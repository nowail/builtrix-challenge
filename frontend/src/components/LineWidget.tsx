import React from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

export default function LineWidget({
  title, data
}: { title: string; data: { ts: string | Date; value: number }[] }) {
  const rows = data.map(d => ({
    t: typeof d.ts === "string" ? d.ts : (d.ts as any).toString(),
    value: d.value,
  }));
  const fmt = (v: string) =>
    new Date(v).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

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
          <p className="label" style={{ color: '#e5e7eb', margin: '0 0 5px 0' }}>{fmt(label)}</p>
          <p className="value" style={{ color: '#3b82f6', margin: '0', fontWeight: 'bold' }}>{`Value: ${Number(payload[0].value).toFixed(4)} kWh`}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="card">
      <h4>{title}</h4>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="t" tickFormatter={fmt} minTickGap={28} />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="value" dot={false} stroke="#3b82f6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
