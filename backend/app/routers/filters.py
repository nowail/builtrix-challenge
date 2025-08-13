from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from ..db import get_db
from ..models import Reading15m

router = APIRouter(prefix="/filters", tags=["filters"])

@router.get("/years")
async def get_years(db=Depends(get_db)):
    q = select(func.extract('year', Reading15m.ts_utc).label("year"))\
        .group_by("year").order_by("year")
    years = [int(row.year) for row in db.execute(q).all()]
    return {"years": years, "latest": (max(years) if years else None)}
