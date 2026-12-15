from datetime import timedelta
from typing import Any

from fastapi.testclient import TestClient

from app.timeutils import today_local
from tests.test_api import NEW_PRODUCT


def _create_product(client: TestClient, headers: dict[str, str]) -> None:
    payload = {
        **NEW_PRODUCT,
        "sizes": ["M", "L"],
        "stock": [{"size": "M", "color": "Negro", "quantity": 5}, {"size": "L", "color": "Negro", "quantity": 2}],
    }
    assert client.post("/api/products", json=payload, headers=headers).status_code == 201


def _stock(client: TestClient) -> dict[str, int]:
    product = client.get("/api/products/polera-test").json()
    return {item["size"]: item["quantity"] for item in product["stock"]}


RESERVATION: dict[str, Any] = {
    "customerName": "Juan Pérez",
    "customerPhone": "56912345678",
    "note": "Retira el sábado",
    "items": [
        {"productId": "polera-test", "size": "M", "color": "Negro", "quantity": 2},
        {"productId": "polera-test", "size": "L", "color": "Negro", "quantity": 1, "unitPrice": 15000},
    ],
}


def _reserve(client: TestClient, headers: dict[str, str], **overrides: Any) -> dict[str, Any]:
    res = client.post("/api/reservations", json={**RESERVATION, **overrides}, headers=headers)
    assert res.status_code == 201, res.text
    data: dict[str, Any] = res.json()
    return data


def test_reservation_sets_aside_stock(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    reservation = _reserve(client, admin_headers)

    assert reservation["status"] == "activa"
    assert reservation["totalUnits"] == 3
    # 2 × precio del producto + 1 × precio manual.
    assert reservation["total"] == 2 * 18990 + 15000
    assert reservation["items"][0]["image"] == NEW_PRODUCT["images"][0]
    assert _stock(client) == {"M": 3, "L": 1}


def test_reservation_without_enough_stock_takes_nothing(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    items = [
        {"productId": "polera-test", "size": "M", "color": "Negro", "quantity": 1},
        {"productId": "polera-test", "size": "L", "color": "Negro", "quantity": 3},
    ]
    res = client.post("/api/reservations", json={**RESERVATION, "items": items}, headers=admin_headers)
    assert res.status_code == 409
    assert "quedan 2" in res.json()["detail"]
    # La primera línea tampoco quedó descontada.
    assert _stock(client) == {"M": 5, "L": 2}
    assert client.get("/api/reservations", headers=admin_headers).json() == []


def test_cancel_returns_stock(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    reservation = _reserve(client, admin_headers)

    res = client.post(f"/api/reservations/{reservation['id']}/cancel", headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["status"] == "cancelada"
    assert _stock(client) == {"M": 5, "L": 2}

    # No se puede cancelar dos veces ni vender una cancelada.
    assert client.post(f"/api/reservations/{reservation['id']}/cancel", headers=admin_headers).status_code == 409
    assert client.post(f"/api/reservations/{reservation['id']}/complete", headers=admin_headers).status_code == 409


def test_complete_creates_orders_without_taking_stock_again(
    client: TestClient, admin_headers: dict[str, str]
) -> None:
    _create_product(client, admin_headers)
    reservation = _reserve(client, admin_headers)

    res = client.post(f"/api/reservations/{reservation['id']}/complete", headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["status"] == "vendida"
    assert _stock(client) == {"M": 3, "L": 1}

    orders = client.get("/api/orders", headers=admin_headers).json()
    assert sorted((o["size"], o["quantity"], o["unitPrice"]) for o in orders) == [("L", 1, 15000), ("M", 2, 18990)]
    assert all(o["customerName"] == "Juan Pérez" for o in orders)

    # Borrar la reserva vendida no toca el stock ni las ventas.
    assert client.delete(f"/api/reservations/{reservation['id']}", headers=admin_headers).status_code == 204
    assert _stock(client) == {"M": 3, "L": 1}
    assert len(client.get("/api/orders", headers=admin_headers).json()) == 2


def test_delete_active_returns_stock(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    reservation = _reserve(client, admin_headers)
    assert client.delete(f"/api/reservations/{reservation['id']}", headers=admin_headers).status_code == 204
    assert _stock(client) == {"M": 5, "L": 2}


def test_public_link_hides_private_data(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    reservation = _reserve(client, admin_headers)

    res = client.get(f"/api/public/reservations/{reservation['code']}")
    assert res.status_code == 200
    public = res.json()
    assert public["customerName"] == "Juan Pérez"
    assert public["total"] == reservation["total"]
    assert "customerPhone" not in public and "note" not in public and "id" not in public

    assert client.get("/api/public/reservations/no-existe").status_code == 404


def test_admin_endpoints_require_session(client: TestClient) -> None:
    assert client.get("/api/reservations").status_code == 401
    assert client.post("/api/reservations", json=RESERVATION).status_code == 401


def test_expiry(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    yesterday = (today_local() - timedelta(days=1)).isoformat()
    res = client.post("/api/reservations", json={**RESERVATION, "expiresOn": yesterday}, headers=admin_headers)
    assert res.status_code == 422

    reservation = _reserve(client, admin_headers, expiresOn=today_local().isoformat())
    assert reservation["expired"] is False

    # Al editar sí se permite una fecha pasada; la reserva queda marcada como vencida.
    res = client.patch(
        f"/api/reservations/{reservation['id']}", json={"expiresOn": yesterday}, headers=admin_headers
    )
    assert res.json()["expired"] is True
    assert _stock(client) == {"M": 3, "L": 1}


def test_complete_with_one_unit_discounted(client: TestClient, admin_headers: dict[str, str]) -> None:
    _create_product(client, admin_headers)
    reservation = _reserve(client, admin_headers)
    url = f"/api/reservations/{reservation['id']}/complete"
    # De las 2 M, una va a precio costo y la otra a precio normal. La L no viene: va a su precio.
    one_off = {"itemIndex": 0, "quantity": 1, "unitPrice": 10000}
    normal = {"itemIndex": 0, "quantity": 1, "unitPrice": 18990}

    assert client.post(url, json={"lines": [one_off, normal]}, headers=admin_headers).status_code == 422
    assert client.post(url, json={"lines": [normal]}, headers=admin_headers).status_code == 422
    assert client.get(f"/api/reservations/{reservation['id']}", headers=admin_headers).json()["status"] == "activa"

    one_off["discountReason"] = "Precio costo: mancha en la manga"
    res = client.post(url, json={"lines": [one_off, normal]}, headers=admin_headers)
    assert res.status_code == 200, res.text

    orders = client.get("/api/orders", headers=admin_headers).json()
    summary = sorted((o["size"], o["quantity"], o["unitPrice"], o["listPrice"], o["discountReason"]) for o in orders)
    assert summary == [
        ("L", 1, 15000, 15000, ""),
        ("M", 1, 10000, 18990, "Precio costo: mancha en la manga"),
        ("M", 1, 18990, 18990, ""),
    ]
    assert _stock(client) == {"M": 3, "L": 1}
