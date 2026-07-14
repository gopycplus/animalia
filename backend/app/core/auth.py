import httpx
from fastapi import Request, HTTPException, Depends
from pydantic import BaseModel

from app.core.config import get_settings


class UserSession(BaseModel):
    id: str
    email: str
    email_verified: bool
    name: str | None = None
    image: str | None = None


AUTH_SERVICE_URL: str | None = None


def _get_auth_url() -> str:
    global AUTH_SERVICE_URL
    if AUTH_SERVICE_URL is None:
        AUTH_SERVICE_URL = get_settings().auth_service_url
    return AUTH_SERVICE_URL


async def get_session_user(request: Request) -> UserSession | None:
    cookie = request.headers.get("cookie", "")
    if not cookie:
        return None

    auth_url = _get_auth_url()
    if not auth_url:
        return None

    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(
                f"{auth_url}/api/auth/get-session",
                headers={"cookie": cookie},
            )
            if resp.status_code != 200:
                return None
            data = resp.json()
            if not data or not data.get("user"):
                return None
            user = data["user"]
            return UserSession(
                id=user["id"],
                email=user["email"],
                email_verified=user.get("emailVerified", False),
                name=user.get("name"),
                image=user.get("image"),
            )
    except httpx.RequestError:
        return None


async def require_user(request: Request) -> UserSession:
    user = await get_session_user(request)
    if user is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user


async def optional_user(request: Request) -> UserSession | None:
    return await get_session_user(request)
