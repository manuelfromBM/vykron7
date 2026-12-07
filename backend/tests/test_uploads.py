import hashlib

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.routers.uploads import sign_params

URL = "/api/uploads/signature"


@pytest.fixture
def cloudinary_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "cloudinary_cloud_name", "demo")
    monkeypatch.setattr(settings, "cloudinary_api_key", "1234567890")
    monkeypatch.setattr(settings, "cloudinary_api_secret", "secreto-cloudinary")


def test_sign_params_matches_cloudinary_docs() -> None:
    # Ejemplo de la documentación oficial de Cloudinary.
    params: dict[str, str | int] = {"timestamp": 1315060510, "public_id": "sample_image", "eager": "w_400,h_300,c_pad|w_260,h_200,c_crop"}
    expected = hashlib.sha1(
        b"eager=w_400,h_300,c_pad|w_260,h_200,c_crop&public_id=sample_image&timestamp=1315060510abcd"
    ).hexdigest()
    assert sign_params(params, "abcd") == expected


@pytest.mark.usefixtures("cloudinary_configured")
def test_signature_requires_admin(client: TestClient) -> None:
    assert client.post(URL).status_code == 401


@pytest.mark.usefixtures("cloudinary_configured")
def test_signature_ok(client: TestClient, admin_headers: dict[str, str]) -> None:
    res = client.post(URL, headers=admin_headers)
    assert res.status_code == 200
    body = res.json()
    assert body["cloudName"] == "demo"
    assert body["apiKey"] == "1234567890"
    assert body["folder"] == settings.cloudinary_folder
    assert "secreto-cloudinary" not in res.text
    assert body["signature"] == sign_params(
        {"folder": body["folder"], "timestamp": body["timestamp"]}, "secreto-cloudinary"
    )


def test_signature_without_config(client: TestClient, admin_headers: dict[str, str], monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "cloudinary_api_secret", "")
    assert client.post(URL, headers=admin_headers).status_code == 503
