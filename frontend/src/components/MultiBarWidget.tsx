import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

type KeyDef = { key: string; name: string };
type Row = { label: string; [series: string]: number };

export default function MultiBarWidget({
  title, rows, keys
}: { title: string; rows: Row[]; keys: KeyDef[] }) {
  return (
    <div className="card">
      <h4>{title}</h4>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Legend />
          {keys.map(k => (
            // No color specified → Recharts assigns distinct colors automatically
            <Bar key={k.key} dataKey={k.key} name={k.name} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
