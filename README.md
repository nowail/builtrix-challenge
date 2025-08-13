# Builtrix Challenge – Full Stack (React + FastAPI + Postgres)

Implements the requirements from the challenge doc: login (mock), sidebar, dashboard with map + monthly/daily/15-min bar charts, hourly energy source pie, filters by year/building, and click-through drilldowns. CSVs are loaded into Postgres on startup.

> Source brief (dashboard + datasets + hints) taken from the challenge PDF.

## Quick start

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API & docs: http://localhost:8000/docs

### Login (mock)
- Any email + any password works. Token is a signed mock JWT. Profile is first/last/email derived from the email.

## Data
- Place `metadata.csv`, `smart_meter.csv`, `energy_source_breakdown.csv` under `backend/data/` (sample headers included in repo). On first run, ETL imports the CSVs into Postgres.

## Notable interactions
- Year & building filters apply to all widgets.
- Click a **month** in Monthly bar → Daily chart filters to that month.
- Click a **day** in Daily bar → 15-min chart filters to that day.
- Click a **marker** on the map → filters the charts to that building.

## Tech
- Backend: FastAPI, SQLAlchemy, Postgres, Pandas ETL
- Frontend: React + Vite + TS, Recharts, Leaflet
- Dockerized for easy run

```
Tables:
- buildings (cpe, name, fulladdress, lat, lon, totalarea)
- readings_15m (cpe, ts_utc, active_kwh)
- energy_mix_hourly (ts_utc, renewable*, nonrenewable*, hydropumpedstorage, unknown)
- materialized views (or cached endpoints) for monthly/daily aggregation
```

---
```
API (main ones):
GET /buildings
GET /charts/monthly?year=2024&cpe=all
GET /charts/daily?year=2024&month=7&cpe=XYZ
GET /charts/quarterhour?date=2024-07-21&cpe=XYZ
GET /charts/breakdown?year=2024&month=7&day=21&cpe=XYZ
POST /auth/login { email, password }
GET /profile (Authorization: Bearer <token>)
```

---

## Notes
- The hint requires aggregating to **hourly** then multiplying by energy mix percentages per hour to produce source totals. We do this in `/charts/breakdown`.
- If CSVs are huge, swap to COPY for import and add indexes on `(cpe, ts_utc)`.

---

# License
MIT
