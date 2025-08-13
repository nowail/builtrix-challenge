import pandas as pd
from sqlalchemy.orm import Session
from sqlalchemy import text
from ..models import Building, Reading15m, EnergyMixHourly

DATE_FMT = "%Y-%m-%d %H:%M:%S"


def load_csvs(db: Session, data_dir: str = "/app/data"):
    # buildings/metadata
    meta = pd.read_csv(f"{data_dir}/metadata.csv")
    meta = meta.rename(columns={"totalarea": "totalarea"})
    for _, r in meta.iterrows():
        b = Building(
            cpe=str(r["cpe"]),
            name=str(r["name"]),
            fulladdress=str(r["fulladdress"]),
            lat=float(r["lat"]),
            lon=float(r["lon"]),
            totalarea=float(r["totalarea"]),
        )
        db.merge(b)
    db.commit()

    # 15-min readings - skip if data already exists
    try:
        existing_count = db.query(Reading15m).count()
        if existing_count > 0:
            print(f"Skipping smart meter data load - {existing_count} records already exist")
        else:
            chunksize = 100_000
            for chunk in pd.read_csv(f"{data_dir}/smart_meter.csv", chunksize=chunksize):
                chunk["ts_utc"] = pd.to_datetime(chunk["timestamp"], format="%d-%m-%Y %H:%M")  # DD-MM-YYYY HH:MM format
                recs = [
                    Reading15m(cpe=str(r.cpe), ts_utc=r.ts_utc.to_pydatetime(), active_kwh=float(r.active_energy))
                    for r in chunk.itertuples(index=False)
                ]
                db.bulk_save_objects(recs)
                db.commit()
    except Exception as e:
        print(f"Error loading smart meter data: {e}")
        db.rollback()

    # hourly energy mix - skip if data already exists
    try:
        existing_count = db.query(EnergyMixHourly).count()
        if existing_count > 0:
            print(f"Skipping energy mix data load - {existing_count} records already exist")
        else:
            mix_chunks = pd.read_csv(f"{data_dir}/energy_source_breakdown.csv")
            mix_chunks["ts_utc"] = pd.to_datetime(mix_chunks["timestamp"], format="%d-%m-%Y %H:%M")  # DD-MM-YYYY HH:MM format
            for r in mix_chunks.itertuples(index=False):
                db.add(EnergyMixHourly(
                    ts_utc=r.ts_utc.to_pydatetime(),
                    renewable=float(r.renewable),
                    renewable_biomass=float(r.renewable_biomass),
                    renewable_hydro=float(r.renewable_hydro),
                    renewable_solar=float(r.renewable_solar),
                    renewable_wind=float(r.renewable_wind),
                    renewable_geothermal=float(r.renewable_geothermal),
                    renewable_otherrenewable=float(r.renewable_otherrenewable),
                    nonrenewable=float(r.nonrenewable),
                    nonrenewable_coal=float(r.nonrenewable_coal),
                    nonrenewable_gas=float(r.nonrenewable_gas),
                    nonrenewable_nuclear=float(r.nonrenewable_nuclear),
                    nonrenewable_oil=float(r.nonrenewable_oil),
                    hydropumpedstorage=float(r.hydropumpedstorage),
                    unknown=float(r.unknown),
                ))
            db.commit()
    except Exception as e:
        print(f"Error loading energy mix data: {e}")
        db.rollback()

    # helpful indexes
    db.execute(text("CREATE INDEX IF NOT EXISTS ix_r15m_cpe_ts ON readings_15m(cpe, ts_utc);"))
    db.execute(text("CREATE INDEX IF NOT EXISTS ix_mix_ts ON energy_mix_hourly(ts_utc);"))
    db.commit()
