import { useMemo } from "react";

type Point = { label: string; value: number }; // label: 'YYYY-MM-DD'

function dowMon0(date: Date) { const d = date.getDay(); return (d + 6) % 7; }
function lastDayOfMonth(y: number, m1: number) { return new Date(y, m1, 0).getDate(); }

function quantize(values: number[]) {
  const v = values.filter(x => x > 0).sort((a,b) => a-b);
  if (v.length === 0) return { cuts: [0,0,0,0,0], max: 0 };
  const q = (p: number) => v[Math.floor((v.length-1)*p)];
  return {
    cuts: [q(0.10), q(0.30), q(0.55), q(0.80), q(0.95)], // 6 bins → 5 cut points
    max: v[v.length-1]
  };
}
function levelFor(x: number, cuts: number[]) {
  if (x <= 0) return 0;
  let lvl = 1;
  for (const c of cuts) { if (x > c) lvl++; else break; }
  return Math.min(lvl, 5); // 0..5
}

export default function DailyHeatmap({
  title,
  data,
  year,
  month, // 1..12
  onDayClick,
}: {
  title: string;
  data: Point[];
  year: number;
  month: number;
  onDayClick?: (isoDate: string) => void;
}) {
  const { cols, cells, cuts, maxVal } = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const days = lastDayOfMonth(year, month);
    const offset = dowMon0(first);               // leading blanks before day 1
    const cols = Math.ceil((offset + days) / 7); // number of week columns

    const byISO = new Map<string, number>(data.map(d => [d.label, d.value]));
    const vals: number[] = [];
    const cells: { row: number; col: number; iso: string; value: number | null; day: number | null }[] = [];

    // Fill all calendar positions (includes blanks)
    for (let day = 1; day <= days; day++) {
      const date = new Date(year, month - 1, day);
      const dow = dowMon0(date);
      const idx = offset + (day - 1);
      const col = Math.floor(idx / 7);
      const iso = date.toISOString().slice(0, 10);
      const v = byISO.get(iso) ?? 0;
      vals.push(v);
      cells.push({ row: dow, col, iso, value: v, day });
    }
    // quantization
    const { cuts, max } = quantize(vals);

    // Add explicit blanks: before first
    for (let i = 0; i < offset; i++) cells.push({ row: i, col: 0, iso: "", value: null, day: null });
    // trailing blanks to complete last col
    const total = cols * 7, used = offset + days, trailing = total - used;
    for (let i = 0; i < trailing; i++) {
      const row = (used + i) % 7; const col = cols - 1;
      cells.push({ row, col, iso: "", value: null, day: null });
    }

    return { cols, cells, cuts, maxVal: max };
  }, [data, year, month]);

  const monthName = new Date(year, month - 1, 1).toLocaleString(undefined, { month: "long" });

  return (
    <div className="card">
      <h4 style={{ marginBottom: 6 }}>{title}</h4>
      <div className="legend" style={{ marginBottom: 8 }}>{monthName} {year}</div>

      <div
        className="heatmap-grid"
        style={{ gridTemplateColumns: `auto repeat(${cols}, 16px)` }}
      >
        {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((wd,i)=>(
          <div key={wd} className="heatmap-wlabel" style={{ gridColumn: 1, gridRow: i+1, alignSelf:"center" }}>
            <span className="legend">{wd}</span>
          </div>
        ))}

        {cells.map((c, idx) => {
          const gridColumn = c.col + 2;  // +1 for 1-based +1 for weekday label column
          const gridRow = c.row + 1;
          if (c.value === null) {
            return <div key={idx} style={{
              gridColumn, gridRow, width:16, height:16,
              border:"1px dashed #334155", borderRadius:4, opacity:.5
            }} />;
          }
          const lvl = levelFor(c.value, cuts); // 0..5
          const title = `${c.iso}\n${(c.value ?? 0).toLocaleString()} kWh`;
          return (
            <button
              key={idx}
              className={`hm hm-l${lvl}`}
              style={{ gridColumn, gridRow }}
              aria-label={title}
              title={title}
              onClick={() => onDayClick && onDayClick(c.iso)}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div className="heatmap-legend">
        <span className="legend">Lower</span>
        <div className="legend-swatches">
          {[0,1,2,3,4,5].map(l => <span key={l} className={`hm hm-l${l}`} />)}
        </div>
        <span className="legend">Higher</span>
        <span className="legend" style={{ marginLeft: 8 }}>max: {maxVal.toLocaleString()} kWh</span>
      </div>

      <div className="legend" style={{ marginTop: 6 }}>
        Tip: click a day to load the 15-minute series and update the energy mix.
      </div>
    </div>
  );
}
