import asyncio

from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas import LoginRequest, OkResponse, TokenResponse
from app.security import authenticate, create_access_token, require_admin

router = APIRouter(prefix="/auth", tags=["auth"])

# Pausa ante contraseña incorrecta para frenar ataques de fuerza bruta.
_FAILED_LOGIN_DELAY_SECONDS = 1.0


@router.post("/login")
async def login(payload: LoginRequest) -> TokenResponse:
    if not authenticate(payload.password):
        await asyncio.sleep(_FAILED_LOGIN_DELAY_SECONDS)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Contraseña incorrecta")
    token, expires_at = create_access_token()
    return TokenResponse(access_token=token, expires_at=expires_at)


@router.get("/me", dependencies=[Depends(require_admin)])
def me() -> OkResponse:
    return OkResponse()
