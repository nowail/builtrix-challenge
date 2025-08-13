import { useEffect, useState } from 'react'
import {
  getBuildings, getMonthly, getDaily, getQuarterHour, getBreakdown, getAvailableYears,
  getMonthlyMulti, getDailyMulti, getHourlyMulti
} from '../api/client'
import MapWidget from '../components/MapWidget'
import BarWidget from '../components/BarWidget'
import PieWidget from '../components/PieWidget'
import Filters from '../components/Filters'
import DailyHeatmap from '../components/DailyHeatmap'
import LineWidget from '../components/LineWidget'
import MultiBarWidget from '../components/MultiBarWidget'
import MultiLineWidget from '../components/MultiLineWidget'

type BarPoint = { label: string; value: number }

export default function Dashboard(){
  const [buildings, setBuildings] = useState<any[]>([])
  const [cpe, setCpe] = useState<string>('all')

  const [availableYears, setAvailableYears] = useState<number[]>([])
  const [year, setYear] = useState<number | null>(null)

  // single-series states
  const [monthly, setMonthly] = useState<BarPoint[]>([])
  const [daily, setDaily] = useState<BarPoint[]>([])
  const [qh, setQh] = useState<{ ts: string; value: number }[]>([])

  // multi-series states
  const [monthlyG, setMonthlyG] = useState<{ rows:any[]; keys:{key:string;name:string}[] }>({ rows: [], keys: [] })
  const [dailyG, setDailyG] = useState<{ rows:any[]; keys:{key:string;name:string}[] }>({ rows: [], keys: [] })
  const [hourlyG, setHourlyG] = useState<{ rows:any[]; keys:{key:string;name:string}[] }>({ rows: [], keys: [] })

  const [pie, setPie] = useState<{ label: string; value: number }[]>([])
  const [pickedMonth, setPickedMonth] = useState<number | null>(null)
  const [pickedDay, setPickedDay] = useState<string | null>(null)

  // bootstrap
  useEffect(() => { (async () => { setBuildings(await getBuildings()) })() }, [])
  useEffect(() => { (async () => {
    try {
      const { years, latest } = await getAvailableYears()
      setAvailableYears(years || []); setYear(latest ?? (years?.[years.length-1] ?? null))
    } catch {
      const fb = [2021, 2022, 2023]; setAvailableYears(fb); setYear(2023)
    }
  })() }, [])

  // year or building change
  useEffect(() => { (async () => {
    if (year === null) return
    setPickedMonth(null); setPickedDay(null)
    setDaily([]); setQh([])
    setDailyG({ rows: [], keys: [] }); setHourlyG({ rows: [], keys: [] })

    if (cpe === 'all') {
      // multi: monthly grouped
      const m = await getMonthlyMulti(year); setMonthlyG(m)
      const lastMo = m.rows.length ? parseInt(m.rows[m.rows.length-1].label, 10) : 1
      setPickedMonth(lastMo)
      // pie (month scope)
      const pb = await getBreakdown({ year, month: lastMo, cpe: 'all' }); setPie(pb.slices)
    } else {
      // single: monthly for one cpe
      const m = await getMonthly(year, cpe); setMonthly(m)
      const lastMo = m.length ? parseInt(m[m.length-1].label, 10) : 1
      setPickedMonth(lastMo)
      const pb = await getBreakdown({ year, month: lastMo, cpe }); setPie(pb.slices)
    }
  })() }, [year, cpe])

  // month change
  useEffect(() => { (async () => {
    if (year === null || pickedMonth === null) return
    setPickedDay(null); setQh([]); setHourlyG({ rows: [], keys: [] })

    if (cpe === 'all') {
      const d = await getDailyMulti(year, pickedMonth); setDailyG(d)
      const pb = await getBreakdown({ year, month: pickedMonth, cpe: 'all' }); setPie(pb.slices)
    } else {
      const d = await getDaily(year, pickedMonth, cpe); setDaily(d)
      const pb = await getBreakdown({ year, month: pickedMonth, cpe }); setPie(pb.slices)
    }
  })() }, [pickedMonth, year, cpe])

  // handlers
  const onMonthClick = (label: string) => {
    const mo = parseInt(label, 10); if (!Number.isNaN(mo)) setPickedMonth(mo)
  }

  const onDayClick = async (isoDate: string) => {
    if (year === null) return
    setPickedDay(isoDate)

    if (cpe === 'all') {
      // multi: hourly (per building)
      const hg = await getHourlyMulti(isoDate); setHourlyG(hg)
      const dt = new Date(isoDate)
      const pb = await getBreakdown({ year, month: dt.getMonth()+1, day: dt.getDate(), cpe: 'all' }); setPie(pb.slices)
    } else {
      // single: 15-min line
      const q = await getQuarterHour(isoDate, cpe); setQh(q)
      const dt = new Date(isoDate)
      const pb = await getBreakdown({ year, month: dt.getMonth()+1, day: dt.getDate(), cpe }); setPie(pb.slices)
    }
  }

  const onPickBuilding = (newCpe: string) => setCpe(newCpe?.toLowerCase?.() === 'all' ? 'all' : newCpe)

  const monthForHeatmap =
    pickedMonth ?? (monthly.length ? parseInt(monthly[monthly.length - 1].label, 10) : 1)

  return (
    <div>
      <Filters
        year={year ?? availableYears[availableYears.length - 1] ?? 2023}
        setYear={setYear as any}
        cpe={cpe}
        setCpe={setCpe}
        buildings={buildings}
      />

      <div className="row" style={{ marginTop: 12 }}>
        <MapWidget buildings={buildings} onPick={onPickBuilding} />
        <PieWidget title="Energy Source Breakdown" data={pie} />
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        {cpe === 'all' ? (
          <MultiBarWidget title="Monthly Consumption (kWh) — All Buildings"
                          rows={monthlyG.rows} keys={monthlyG.keys} />
        ) : (
          <BarWidget title="Monthly Consumption (kWh)"
                     data={monthly} onBarClick={onMonthClick} />
        )}

        {cpe === 'all' ? (
          <MultiBarWidget title={`Daily Consumption (kWh) — ${pickedMonth ?? ''}/${year}`}
                          rows={dailyG.rows} keys={dailyG.keys} />
        ) : (
          <DailyHeatmap
            title="Daily Consumption (kWh) – Week × Weekday"
            data={daily}
            year={year ?? 2023}
            month={monthForHeatmap}
            onDayClick={onDayClick}
          />
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        {cpe === 'all' ? (
          <MultiLineWidget title={pickedDay ? `Hourly Consumption — ${pickedDay}` : "Hourly Consumption (pick a day)"}
                           rows={hourlyG.rows} keys={hourlyG.keys} />
        ) : (
          <LineWidget title="15-minute Consumption" data={qh} />
        )}
      </div>
    </div>
  )
}
