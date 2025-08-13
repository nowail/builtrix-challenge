from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import date

# Monthly kWh per building or all
MONTHLY_SQL = """
SELECT
  EXTRACT(YEAR FROM ts_utc) AS yr,
  EXTRACT(MONTH FROM ts_utc) AS mo,
  SUM(active_kwh) AS kwh
FROM readings_15m
WHERE (:cpe = 'all' OR cpe = :cpe)
  AND EXTRACT(YEAR FROM ts_utc) = :year
GROUP BY 1,2
ORDER BY 1,2;
"""

DAILY_SQL = """
SELECT
  DATE(ts_utc) AS d,
  SUM(active_kwh) AS kwh
FROM readings_15m
WHERE (:cpe = 'all' OR cpe = :cpe)
  AND EXTRACT(YEAR FROM ts_utc) = :year
  AND EXTRACT(MONTH FROM ts_utc) = :month
GROUP BY 1
ORDER BY 1;
"""

QH_SQL = """
SELECT ts_utc, SUM(active_kwh) AS kwh
FROM readings_15m
WHERE (:cpe = 'all' OR cpe = :cpe)
  AND DATE(ts_utc) = :d
GROUP BY ts_utc
ORDER BY ts_utc;
"""

# Hourly breakdown: aggregate to hour, multiply by mix
BREAKDOWN_SQL = """
WITH hourly AS (
  SELECT date_trunc('hour', ts_utc) h, SUM(active_kwh) kwh
  FROM readings_15m
  WHERE (:cpe = 'all' OR cpe = :cpe)
    AND EXTRACT(YEAR FROM ts_utc) = :year
    AND (:month IS NULL OR EXTRACT(MONTH FROM ts_utc) = :month)
    AND (:day IS NULL OR EXTRACT(DAY FROM ts_utc) = :day)
  GROUP BY 1
)
SELECT
  SUM(kwh * m.renewable) AS renewable,
  SUM(kwh * m.nonrenewable) AS nonrenewable,
  SUM(kwh * m.hydropumpedstorage) AS hydropumpedstorage,
  SUM(kwh * m.unknown) AS unknown,
  -- subcategories (optional for pie drill):
  SUM(kwh * m.renewable_solar) AS renewable_solar,
  SUM(kwh * m.renewable_wind) AS renewable_wind,
  SUM(kwh * m.nonrenewable_gas) AS nonrenewable_gas,
  SUM(kwh * m.nonrenewable_coal) AS nonrenewable_coal,
  SUM(kwh * m.nonrenewable_oil) AS nonrenewable_oil,
  SUM(kwh * m.nonrenewable_nuclear) AS nonrenewable_nuclear
FROM hourly h
JOIN energy_mix_hourly m ON m.ts_utc = h.h;
"""


def monthly(db: Session, year: int, cpe: str):
    rows = db.execute(text(MONTHLY_SQL), {"year": year, "cpe": cpe}).mappings().all()
    return [{"label": f"{int(r['mo']):02d}", "value": float(r["kwh"])} for r in rows]


def daily(db: Session, year: int, month: int, cpe: str):
    rows = db.execute(text(DAILY_SQL), {"year": year, "month": month, "cpe": cpe}).mappings().all()
    return [{"label": str(r["d"]), "value": float(r["kwh"])} for r in rows]


def quarterhour(db: Session, d: date, cpe: str):
    rows = db.execute(text(QH_SQL), {"d": d, "cpe": cpe}).mappings().all()
    return [{"ts": r["ts_utc"], "value": float(r["kwh"])} for r in rows]


def breakdown(db: Session, year: int, month: int | None, day: int | None, cpe: str):
    rows = db.execute(text(BREAKDOWN_SQL), {"year": year, "month": month, "day": day, "cpe": cpe}).mappings().one()
    # Build slices
    return {
      "slices": [
        {"label": "Renewable", "value": rows["renewable"] or 0.0},
        {"label": "Non-Renewable", "value": rows["nonrenewable"] or 0.0},
        {"label": "Hydro Pumped Storage", "value": rows["hydropumpedstorage"] or 0.0},
        {"label": "Unknown", "value": rows["unknown"] or 0.0},
      ]
    }
