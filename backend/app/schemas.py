from pydantic import BaseModel
from typing import List
from datetime import datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserProfile(BaseModel):
    first_name: str
    last_name: str
    email: str
    avatar: str


class BuildingOut(BaseModel):
    cpe: str
    name: str
    fulladdress: str
    lat: float
    lon: float
    totalarea: float


class BarPoint(BaseModel):
    label: str
    value: float


class QuarterHourPoint(BaseModel):
    ts: datetime
    value: float


class BreakdownSlice(BaseModel):
    label: str
    value: float


class BreakdownOut(BaseModel):
    slices: List[BreakdownSlice]
