from sqlalchemy import Column, String, Float, BigInteger, DateTime, UniqueConstraint
from .db import Base


class Building(Base):
    __tablename__ = "buildings"
    cpe = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    fulladdress = Column(String, nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    totalarea = Column(Float, nullable=False)


class Reading15m(Base):
    __tablename__ = "readings_15m"
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    cpe = Column(String, nullable=False, index=True)
    ts_utc = Column(DateTime, nullable=False, index=True)
    active_kwh = Column(Float, nullable=False)
    __table_args__ = (UniqueConstraint("cpe", "ts_utc", name="uq_cpe_ts"),)


class EnergyMixHourly(Base):
    __tablename__ = "energy_mix_hourly"
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    ts_utc = Column(DateTime, unique=True, index=True, nullable=False)
    renewable = Column(Float, nullable=False)
    renewable_biomass = Column(Float, nullable=False)
    renewable_hydro = Column(Float, nullable=False)
    renewable_solar = Column(Float, nullable=False)
    renewable_wind = Column(Float, nullable=False)
    renewable_geothermal = Column(Float, nullable=False)
    renewable_otherrenewable = Column(Float, nullable=False)
    nonrenewable = Column(Float, nullable=False)
    nonrenewable_coal = Column(Float, nullable=False)
    nonrenewable_gas = Column(Float, nullable=False)
    nonrenewable_nuclear = Column(Float, nullable=False)
    nonrenewable_oil = Column(Float, nullable=False)
    hydropumpedstorage = Column(Float, nullable=False)
    unknown = Column(Float, nullable=False)
