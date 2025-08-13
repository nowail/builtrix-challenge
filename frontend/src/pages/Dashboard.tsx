import { useEffect, useState } from 'react'
import { getBuildings, getMonthly, getDaily, getQuarterHour, getBreakdown, getAvailableYears } from '../api/client'
import MapWidget from '../components/MapWidget'
import BarWidget from '../components/BarWidget'
import PieWidget from '../components/PieWidget'
import Filters from '../components/Filters'
import DailyHeatmap from '../components/DailyHeatmap';
import LineWidget from '../components/LineWidget';

export default function Dashboard(){
  const [buildings, setBuildings] = useState<any[]>([])
  const [availableYears, setAvailableYears] = useState<number[]>([])
  const [year, setYear] = useState<number | null>(null)
  const [cpe, setCpe] = useState<string>('all')

  const [monthly, setMonthly] = useState<any[]>([])
  const [daily, setDaily] = useState<any[]>([])
  const [qh, setQh] = useState<any[]>([])
  const [pie, setPie] = useState<any[]>([])

  const [pickedMonth, setPickedMonth] = useState<number | null>(null)
  const [pickedDay, setPickedDay] = useState<string | null>(null)

  useEffect(() => { (async () => {
    const b = await getBuildings(); setBuildings(b)
  })() }, [])

  // Load available years and set default
  useEffect(() => {
    getAvailableYears()
      .then(({ years, latest }) => {
        setAvailableYears(years);
        setYear(latest ?? years[years.length - 1] ?? null);
      })
      .catch(() => {
        // fallback if endpoint unavailable
        setAvailableYears([2021, 2022, 2023]);
        setYear(2023);
      });
  }, []);

  // Load chart data when year changes
  useEffect(() => { (async () => {
    if (year === null) return;
    
    const m = await getMonthly(year, cpe); setMonthly(m)
    const defaultMonth = (m[m.length-1]?.label) ? parseInt(m[m.length-1].label) : 1
    const mo = pickedMonth ?? defaultMonth
    const d = await getDaily(year, mo, cpe); setDaily(d)
    const lastDay = d[d.length-1]?.label
    if (lastDay) {
      const q = await getQuarterHour(lastDay, cpe); setQh(q)
      const pb = await getBreakdown({ year, month: mo, day: new Date(lastDay).getDate(), cpe }); setPie(pb.slices)
    } else {
      const pb = await getBreakdown({ year, cpe }); setPie(pb.slices)
    }
  })() }, [year, cpe])

  const onMonthClick = async (label: string) => {
    if (year === null) return;
    const mo = parseInt(label); setPickedMonth(mo)
    const d = await getDaily(year, mo, cpe); setDaily(d)
    const pb = await getBreakdown({ year, month: mo, cpe }); setPie(pb.slices)
  }

  const onDayClick = async (label: string) => {
    if (year === null) return;
    setPickedDay(label)
    const q = await getQuarterHour(label, cpe); setQh(q)
    const date = new Date(label)
    const pb = await getBreakdown({ year, month: date.getMonth()+1, day: date.getDate(), cpe }); setPie(pb.slices)
  }

  const onPickBuilding = (c: string) => setCpe(c)

  return (
    <div>
      <Filters year={year || 2023} setYear={setYear} cpe={cpe} setCpe={setCpe} buildings={buildings} />
      {/* Year */}
      <select
        value={year ?? ""}
        onChange={e => setYear(Number(e.target.value))}
        disabled={!availableYears.length}
      >
        {availableYears.map((y: number) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
      <div className="row" style={{ marginTop: 12 }}>
        <MapWidget buildings={buildings} onPick={onPickBuilding} />
        <PieWidget title="Energy Source Breakdown" data={pie} />
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <BarWidget title="Monthly Consumption (kWh)" data={monthly} onBarClick={onMonthClick} />
        <DailyHeatmap
          title="Daily Consumption (kWh) – Week × Weekday"
          data={daily}
          year={year || 2023}
          month={(pickedMonth ?? (monthly.length ? parseInt(monthly[monthly.length - 1].label) : 1))}
          onDayClick={onDayClick}
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <LineWidget title="15-minute Consumption" data={qh} />
      </div>
    </div>
  )
}
