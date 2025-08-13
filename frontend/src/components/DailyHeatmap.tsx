import React, { useMemo } from "react";
type Point = { label: string; value: number }; // 'YYYY-MM-DD'

const dowMon0 = (d: Date) => (d.getDay() + 6) % 7;
const lastDayOfMonth = (y: number, m1: number) => new Date(y, m1, 0).getDate();

function isoWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function quantize(values: number[]) {
  const v = values.filter(x => x > 0).sort((a,b)=>a-b);
  if (!v.length) return { cuts:[0,0,0,0,0], max:0 };
  const q = (p:number)=> v[Math.floor((v.length-1)*p)];
  return { cuts:[q(0.10), q(0.30), q(0.55), q(0.80), q(0.95)], max:v[v.length-1] };
}

function levelFor(x:number, cuts:number[]) {
  if (x<=0) return 0;
  let lvl = 1;
  for (const c of cuts) { if (x>c) lvl++; else break; }
  return Math.min(lvl, 5); // 0..5
}

export default function DailyHeatmap({
  title, data, year, month, onDayClick
}: {
  title: string;
  data: Point[];
  year: number;
  month: number; // 1..12
  onDayClick?: (isoDate: string) => void;
}) {
  const { cols, cells, cuts, maxVal, weekNums } = useMemo(() => {
    const first = new Date(year, month-1, 1);
    const days = lastDayOfMonth(year, month);
    const offset = dowMon0(first);
    const cols = Math.ceil((offset + days) / 7);
    const byISO = new Map<string, number>(data.map(d => [d.label, d.value]));
    const vals:number[] = [];
    const cells:{row:number; col:number; iso:string; value:number|null}[] = [];

    for (let day=1; day<=days; day++) {
      const dt = new Date(year, month-1, day);
      const dow = dowMon0(dt);
      const idx = offset + (day-1);
      const col = Math.floor(idx/7);
      const iso = dt.toISOString().slice(0,10);
      const v = byISO.get(iso) ?? 0;
      vals.push(v);
      cells.push({ row:dow, col, iso, value:v });
    }
    const { cuts, max } = quantize(vals);

    // ISO week number per column (use Monday of that column or first present day)
    const weekNums:number[] = [];
    for (let c=0; c<cols; c++) {
      // find the Monday of this column, else use first day in that column
      const dayIndex = c*7 - offset + 1; // approximate day number for Monday
      const day = Math.max(1, Math.min(days, dayIndex));
      const dt = new Date(year, month-1, day);
      weekNums.push(isoWeek(dt));
    }
    return { cols, cells, cuts, maxVal:max, weekNums };
  }, [data, year, month]);

  const monthName = new Date(year, month-1, 1).toLocaleString(undefined, { month:"long" });

  return (
    <div className="card">
      <h4 style={{ marginBottom: 6 }}>{title}</h4>
      <div className="legend" style={{ marginBottom: 8 }}>{monthName} {year}</div>

      {/* grid: header row for week numbers + weekday labels column + cells */}
      <div className="heatmap-grid"
           style={{ gridTemplateColumns: `auto repeat(${cols}, 16px)`,
                    gridTemplateRows: `auto repeat(7, 16px)` }}>
        {/* corner spacer */}
        <div style={{ gridColumn: 1, gridRow: 1 }} />

        {/* week numbers on top */}
        {weekNums.map((wk, i) => (
          <div key={`wk-${i}`} className="legend"
               style={{ gridColumn: i+2, gridRow: 1, textAlign:'center', fontSize: 11 }}>
            {wk}
          </div>
        ))}

        {/* weekday labels (Mon..Sun) down the left */}
        {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((wd,i)=>(
          <div key={wd} className="legend"
               style={{ gridColumn: 1, gridRow: i+2, alignSelf:"center" }}>{wd}</div>
        ))}

        {/* cells */}
        {cells.map((c, idx) => {
          const gridColumn = c.col + 2;
          const gridRow = c.row + 2; // +1 for header row
          const lvl = levelFor(c.value ?? 0, cuts); // 0..5
          const title = `${c.iso}\n${(c.value ?? 0).toLocaleString()} kWh`;
          return (
            <button key={idx} className={`hm hm-l${lvl}`}
                    style={{ gridColumn, gridRow }}
                    title={title}
                    onClick={() => onDayClick && onDayClick(c.iso)} />
          );
        })}
      </div>

      {/* legend */}
      <div className="heatmap-legend">
        <span className="legend">Lower</span>
        <div className="legend-swatches">
          {[0,1,2,3,4,5].map(l => <span key={l} className={`hm hm-l${l}`} />)}
        </div>
        <span className="legend">Higher</span>
        <span className="legend" style={{ marginLeft: 8 }}>
          max: {maxVal.toLocaleString()} kWh
        </span>
      </div>
    </div>
  );
}
