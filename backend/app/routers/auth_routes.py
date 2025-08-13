from fastapi import APIRouter
from pydantic import BaseModel
from ..auth import create_mock_token
from ..schemas import Token

router = APIRouter(prefix="/auth", tags=["auth"])

class LoginBody(BaseModel):
    email: str
    password: str

@router.post("/login", response_model=Token)
def login(body: LoginBody):
    # mock auth: always ok
    token = create_mock_token(body.email)
    return {"access_token": token}
