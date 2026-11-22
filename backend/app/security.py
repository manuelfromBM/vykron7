import base64
import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import settings

_SCRYPT_N = 2**14
_SCRYPT_R = 8
_SCRYPT_P = 1
_JWT_ALGORITHM = "HS256"
_ADMIN_SUBJECT = "admin"


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=_SCRYPT_N, r=_SCRYPT_R, p=_SCRYPT_P)
    encoded_salt = base64.b64encode(salt).decode()
    encoded_digest = base64.b64encode(digest).decode()
    return f"scrypt${_SCRYPT_N}${_SCRYPT_R}${_SCRYPT_P}${encoded_salt}${encoded_digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, n, r, p, encoded_salt, encoded_digest = stored_hash.split("$")
        if algorithm != "scrypt":
            return False
        salt = base64.b64decode(encoded_salt)
        expected = base64.b64decode(encoded_digest)
        digest = hashlib.scrypt(password.encode(), salt=salt, n=int(n), r=int(r), p=int(p))
    except ValueError:
        return False
    return hmac.compare_digest(digest, expected)


def create_access_token() -> tuple[str, datetime]:
    expires_at = datetime.now(UTC) + timedelta(minutes=settings.token_ttl_minutes)
    token = jwt.encode(
        {"sub": _ADMIN_SUBJECT, "exp": expires_at},
        settings.jwt_secret,
        algorithm=_JWT_ALGORITHM,
    )
    return token, expires_at


def _ensure_configured() -> None:
    if not settings.admin_password_hash or not settings.jwt_secret:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Faltan ADMIN_PASSWORD_HASH o JWT_SECRET en la configuración",
        )


_bearer = HTTPBearer(auto_error=False)


def require_admin(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> None:
    _ensure_configured()
    unauthorized = HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Sesión inválida o expirada",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise unauthorized
    try:
        payload = jwt.decode(credentials.credentials, settings.jwt_secret, algorithms=[_JWT_ALGORITHM])
    except jwt.InvalidTokenError:
        raise unauthorized from None
    if payload.get("sub") != _ADMIN_SUBJECT:
        raise unauthorized


def authenticate(password: str) -> bool:
    _ensure_configured()
    return verify_password(password, settings.admin_password_hash)
