from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import date
from ..models import Building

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
    try:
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
    except Exception as e:
        print(f"Error in breakdown query: {e}")
        # Return default values if query fails
        return {
            "slices": [
                {"label": "Renewable", "value": 0.0},
                {"label": "Non-Renewable", "value": 0.0},
                {"label": "Hydro Pumped Storage", "value": 0.0},
                {"label": "Unknown", "value": 0.0},
            ]
        }


# Multi-building queries
MONTHLY_MULTI_SQL = """
SELECT r.cpe, EXTRACT(MONTH FROM r.ts_utc)::int AS mo, SUM(r.active_kwh) AS kwh
FROM readings_15m r
WHERE EXTRACT(YEAR FROM r.ts_utc) = :year
GROUP BY r.cpe, mo
ORDER BY mo, r.cpe;
"""

DAILY_MULTI_SQL = """
SELECT r.cpe, DATE(r.ts_utc) AS d, SUM(r.active_kwh) AS kwh
FROM readings_15m r
WHERE EXTRACT(YEAR FROM r.ts_utc) = :year
  AND EXTRACT(MONTH FROM r.ts_utc) = :month
GROUP BY r.cpe, d
ORDER BY d, r.cpe;
"""

HOURLY_MULTI_SQL = """
SELECT r.cpe, date_trunc('hour', r.ts_utc) AS h, SUM(r.active_kwh) AS kwh
FROM readings_15m r
WHERE DATE(r.ts_utc) = :d
GROUP BY r.cpe, h
ORDER BY h, r.cpe;
"""


def _building_name_map(db):
    rows = db.query(Building.cpe, Building.name).all()
    return {cpe: name for cpe, name in rows}


def _pivot(rows, label_key, series_key, value_key, label_fmt=None, name_map=None):
    """
    Turn long rows into:
      { "rows":[ {label, <cpe1>, <cpe2>, ...}, ... ],
        "keys":[ {"key": cpe, "name": "Building name"}, ... ] }
    """
    labels = []
    series = []
    for r in rows:
        lab = r[label_key]
        if label_fmt:
            lab = label_fmt(lab)
        if lab not in labels:
            labels.append(lab)
        s = r[series_key]
        if s not in series:
            series.append(s)

    # fill zeroes
    data = [{"label": lab, **{s: 0.0 for s in series}} for lab in labels]

    # index for fast set
    idx = {lab: i for i, lab in enumerate(labels)}
    for r in rows:
        lab = r[label_key]
        if label_fmt:
            lab = label_fmt(lab)
        data[idx[lab]][r[series_key]] = float(r[value_key] or 0.0)

    keys = [{"key": s, "name": (name_map.get(s, s) if name_map else s)} for s in series]
    return {"rows": data, "keys": keys}


def monthly_multi(db, year: int):
    name_map = _building_name_map(db)
    rows = db.execute(text(MONTHLY_MULTI_SQL), {"year": year}).mappings().all()
    return _pivot(rows, label_key="mo", series_key="cpe", value_key="kwh",
                  label_fmt=lambda m: f"{int(m):02d}", name_map=name_map)


def daily_multi(db, year: int, month: int):
    name_map = _building_name_map(db)
    rows = db.execute(text(DAILY_MULTI_SQL), {"year": year, "month": month}).mappings().all()
    return _pivot(rows, label_key="d", series_key="cpe", value_key="kwh",
                  label_fmt=lambda d: str(d), name_map=name_map)


def hourly_multi(db, d: date):
    name_map = _building_name_map(db)
    rows = db.execute(text(HOURLY_MULTI_SQL), {"d": d}).mappings().all()
    return _pivot(rows, label_key="h", series_key="cpe", value_key="kwh",
                  label_fmt=lambda h: h.strftime("%H:00"), name_map=name_map)
