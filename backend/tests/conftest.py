import os

os.environ["DATABASE_URL"] = "sqlite://"

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app import main, security
from app.config import settings
from app.database import Base, _enable_sqlite_foreign_keys, get_db

ADMIN_PASSWORD = "clave-de-prueba-123"


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setattr(settings, "admin_password_hash", security.hash_password(ADMIN_PASSWORD))
    monkeypatch.setattr(settings, "jwt_secret", "secreto-de-prueba-suficientemente-largo")
    monkeypatch.setattr("app.routers.auth._FAILED_LOGIN_DELAY_SECONDS", 0)

    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    event.listen(engine, "connect", _enable_sqlite_foreign_keys)
    testing_session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    monkeypatch.setattr(main, "engine", engine)
    monkeypatch.setattr(main, "SessionLocal", testing_session)

    def override_get_db() -> Iterator[Session]:
        with testing_session() as db:
            yield db

    main.app.dependency_overrides[get_db] = override_get_db
    with TestClient(main.app) as test_client:
        yield test_client
    main.app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)


@pytest.fixture
def admin_headers(client: TestClient) -> dict[str, str]:
    res = client.post("/api/auth/login", json={"password": ADMIN_PASSWORD})
    assert res.status_code == 200
    token: str = res.json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}
