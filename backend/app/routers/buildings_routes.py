from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Building
from ..schemas import BuildingOut

router = APIRouter(prefix="/buildings", tags=["buildings"])

@router.get("", response_model=list[BuildingOut])
def list_buildings(db: Session = Depends(get_db)):
    rows = db.query(Building).all()
    return [
        {
            "cpe": r.cpe, "name": r.name, "fulladdress": r.fulladdress,
            "lat": r.lat, "lon": r.lon, "totalarea": r.totalarea
        } for r in rows
    ]
