from datetime import datetime, timedelta
from jose import jwt
from .config import settings

ALGO = "HS256"


def create_mock_token(email: str) -> str:
    payload = {
        "sub": email,
        "exp": datetime.utcnow() + timedelta(hours=12),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGO)
