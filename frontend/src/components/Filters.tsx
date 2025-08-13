import React from 'react'

type Props = {
  year: number; setYear: (y: number) => void
  cpe: string; setCpe: (c: string) => void
  buildings: any[]
}
export default function Filters({ year, setYear, cpe, setCpe, buildings }: Props) {
  return (
    <div className="card filters">
      <label>Year
        <select value={year} onChange={e => setYear(parseInt(e.target.value))}>
          <option value={2021}>2021</option>
          <option value={2022}>2022</option>
          <option value={2023}>2023</option>
        </select>
      </label>
      <label>Building
        <select value={cpe} onChange={e => setCpe(e.target.value)}>
          <option value="all">All</option>
          {buildings.map(b => <option key={b.cpe} value={b.cpe}>{b.name}</option>)}
        </select>
      </label>
    </div>
  )
}
