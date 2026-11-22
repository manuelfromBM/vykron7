import jwt
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.security import hash_password, verify_password
from tests.conftest import ADMIN_PASSWORD


def test_hash_roundtrip() -> None:
    stored = hash_password("secreta")
    assert verify_password("secreta", stored)
    assert not verify_password("otra", stored)
    assert not verify_password("secreta", "basura")


def test_login_ok(client: TestClient) -> None:
    res = client.post("/api/auth/login", json={"password": ADMIN_PASSWORD})
    assert res.status_code == 200
    body = res.json()
    assert body["accessToken"] and body["expiresAt"]


def test_login_wrong_password(client: TestClient) -> None:
    assert client.post("/api/auth/login", json={"password": "mala"}).status_code == 401


def test_me(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.get("/api/auth/me", headers=admin_headers).status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer invalido"}).status_code == 401


def test_expired_token_rejected(client: TestClient) -> None:
    expired = jwt.encode({"sub": "admin", "exp": 0}, settings.jwt_secret, algorithm="HS256")
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"}).status_code == 401


def test_token_with_other_secret_rejected(client: TestClient) -> None:
    forged = jwt.encode({"sub": "admin", "exp": 9999999999}, "otro-secreto-distinto-pero-igual-de-largo", algorithm="HS256")
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {forged}"}).status_code == 401


def test_login_disabled_without_config(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "admin_password_hash", "")
    assert client.post("/api/auth/login", json={"password": ADMIN_PASSWORD}).status_code == 503
