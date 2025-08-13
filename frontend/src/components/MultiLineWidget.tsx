import React from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

type KeyDef = { key: string; name: string };
type Row = { label: string; [series: string]: number };

export default function MultiLineWidget({
  title, rows, keys, timeLabel = "HH:00"
}: { title: string; rows: Row[]; keys: KeyDef[]; timeLabel?: string }) {
  return (
    <div className="card">
      <h4>{title}</h4>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Legend />
          {keys.map(k => (
            <Line key={k.key} type="monotone" dataKey={k.key} name={k.name} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
