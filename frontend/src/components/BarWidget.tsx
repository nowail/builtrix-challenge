import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

type Props = { title: string; data: { label: string; value: number }[]; onBarClick?: (label: string) => void }
export default function BarWidget({ title, data, onBarClick }: Props) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip" style={{
          backgroundColor: '#1f2937',
          border: '1px solid #374151',
          padding: '10px',
          borderRadius: '4px',
          color: '#e5e7eb'
        }}>
          <p className="label" style={{ color: '#e5e7eb', margin: '0 0 5px 0' }}>{`${label}`}</p>
          <p className="value" style={{ color: '#4CAF50', margin: '0', fontWeight: 'bold' }}>{`Value: ${Number(payload[0].value).toFixed(4)} kWh`}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="card">
      <h4>{title}</h4>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} onClick={(e) => { if (e && e.activeLabel && onBarClick) onBarClick(e.activeLabel) }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="value" fill="#4CAF50" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
