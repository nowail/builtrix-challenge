from fastapi import APIRouter
from ..schemas import UserProfile

router = APIRouter(prefix="/profile", tags=["profile"])

@router.get("", response_model=UserProfile)
def me(email: str = "demo@user.dev"):
    first, last = (email.split("@")[0] or "Demo").split(".") if "." in email else ("Demo", "User")
    return {
        "first_name": first.capitalize(),
        "last_name": last.capitalize() if last else "User",
        "email": email,
        "avatar": (first[0] if first else "D").upper(),
    }
