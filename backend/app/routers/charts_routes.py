from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from datetime import date
from ..db import get_db
from ..models import Reading15m
from ..services import aggregations as ag
from ..services.aggregations import monthly_multi as ag_monthly_multi
from ..services.aggregations import daily_multi as ag_daily_multi
from ..services.aggregations import hourly_multi as ag_hourly_multi

router = APIRouter(prefix="/charts", tags=["charts"])


def get_latest_year(db: Session) -> int:
    """Get the latest year from the database"""
    q = select(func.extract('year', Reading15m.ts_utc).label("year"))\
        .group_by("year").order_by(func.extract('year', Reading15m.ts_utc).desc())
    result = db.execute(q).first()
    return int(result.year) if result else 2023


@router.get("/monthly")
def monthly(year: int | None = Query(None), cpe: str = Query("all"), db: Session = Depends(get_db)):
    if year is None:
        year = get_latest_year(db)
    return ag.monthly(db, year, cpe)


@router.get("/daily")
def daily(year: int | None = Query(None), month: int | None = Query(None), cpe: str = "all", db: Session = Depends(get_db)):
    if year is None:
        year = get_latest_year(db)
    if month is None:
        # Default to the last month with data
        q = select(func.extract('month', Reading15m.ts_utc).label("month"))\
            .where(func.extract('year', Reading15m.ts_utc) == year)\
            .group_by("month").order_by(func.extract('month', Reading15m.ts_utc).desc())
        result = db.execute(q).first()
        month = int(result.month) if result else 1
    return ag.daily(db, year, month, cpe)


@router.get("/quarterhour")
def quarterhour(date_: date | None = Query(None), cpe: str = "all", db: Session = Depends(get_db)):
    if date_ is None:
        # Default to the last date with data
        q = select(func.date(Reading15m.ts_utc).label("date"))\
            .group_by("date").order_by(func.date(Reading15m.ts_utc).desc())
        result = db.execute(q).first()
        date_ = result.date if result else date(2023, 12, 31)
    return ag.quarterhour(db, date_, cpe)


@router.get("/breakdown")
def breakdown(year: int | None = Query(None), month: int | None = Query(None), day: int | None = Query(None), cpe: str = "all", db: Session = Depends(get_db)):
    if year is None:
        year = get_latest_year(db)
    return ag.breakdown(db, year, month, day, cpe)


@router.get("/monthly_multi")
def monthly_multi(year: int, db: Session = Depends(get_db)):
    return ag_monthly_multi(db, year)


@router.get("/daily_multi")
def daily_multi(year: int, month: int, db: Session = Depends(get_db)):
    return ag_daily_multi(db, year, month)


@router.get("/hourly_multi")
def hourly_multi(date_: date, db: Session = Depends(get_db)):
    return ag_hourly_multi(db, date_)
