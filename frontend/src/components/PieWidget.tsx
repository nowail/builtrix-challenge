import React from 'react'
import { PieChart, Pie, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

type Props = { title: string; data: { label: string; value: number }[] }
export default function PieWidget({ title, data }: Props) {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip" style={{
          backgroundColor: '#1f2937',
          border: '1px solid #374151',
          padding: '10px',
          borderRadius: '4px',
          color: '#e5e7eb'
        }}>
          <p className="label" style={{ color: '#e5e7eb', margin: '0 0 5px 0' }}>{`${payload[0].name}`}</p>
          <p className="value" style={{ color: '#8884d8', margin: '0', fontWeight: 'bold' }}>{`Value: ${Number(payload[0].value).toFixed(4)} kWh`}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="card">
      <h4>{title}</h4>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie 
            data={data} 
            dataKey="value" 
            nameKey="label" 
            outerRadius={80} 
            innerRadius={30}
            label={false}
            fill="#8884d8"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={['#4CAF50', '#FF6B6B', '#FFD93D', '#6C5CE7'][index % 4]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            layout="vertical" 
            verticalAlign="middle" 
            align="right"
            wrapperStyle={{ fontSize: '12px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
