from datetime import timedelta

from fastapi.testclient import TestClient

from app import main
from app.database import get_db
from app.models import HomeVisit
from app.timeutils import local_midnight_utc, today_local


def test_orders_and_metrics_require_auth(client: TestClient) -> None:
    assert client.get("/api/orders").status_code == 401
    assert client.post("/api/orders", json={"productId": "gorra-negra"}).status_code == 401
    assert client.get("/api/metrics").status_code == 401


def test_order_uses_product_price_by_default(client: TestClient, admin_headers: dict[str, str]) -> None:
    product = client.get("/api/products/pantalon-parachute-gris").json()
    res = client.post(
        "/api/orders",
        json={"productId": product["id"], "quantity": 2},
        headers=admin_headers,
    )
    assert res.status_code == 201
    order = res.json()
    assert order["unitPrice"] == product["price"]
    assert order["productName"] == product["name"]

    assert [o["id"] for o in client.get("/api/orders", headers=admin_headers).json()] == [order["id"]]
    assert client.delete(f"/api/orders/{order['id']}", headers=admin_headers).status_code == 204
    assert client.get("/api/orders", headers=admin_headers).json() == []


def test_order_validation(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.post("/api/orders", json={"productId": "no-existe"}, headers=admin_headers).status_code == 404
    tomorrow = (today_local() + timedelta(days=1)).isoformat()
    res = client.post(
        "/api/orders", json={"productId": "pantalon-parachute-gris", "soldOn": tomorrow}, headers=admin_headers
    )
    assert res.status_code == 422


def test_whatsapp_click_is_public(client: TestClient) -> None:
    assert client.post("/api/events/whatsapp-click", json={"productId": "pantalon-parachute-gris"}).status_code == 204
    assert client.post("/api/events/whatsapp-click", json={}).status_code == 204
    assert client.post("/api/events/whatsapp-click", json={"productId": "no-existe"}).status_code == 404


def test_metrics(client: TestClient, admin_headers: dict[str, str]) -> None:
    yesterday = (today_local() - timedelta(days=1)).isoformat()
    old = (today_local() - timedelta(days=10)).isoformat()
    orders = [
        {"productId": "pantalon-parachute-gris", "quantity": 3, "unitPrice": 10000},
        {"productId": "pantalon-parachute-gris", "quantity": 1, "unitPrice": 10000, "soldOn": yesterday},
        {"productId": "pantalon-cargo-verde", "quantity": 1, "unitPrice": 5000},
        # Fuera de la ventana de 7 días, pero dentro del periodo anterior.
        {"productId": "pantalon-cargo-verde", "quantity": 2, "unitPrice": 5000, "soldOn": old},
    ]
    for order in orders:
        assert client.post("/api/orders", json=order, headers=admin_headers).status_code == 201
    for _ in range(2):
        client.post("/api/events/whatsapp-click", json={"productId": "pantalon-cargo-verde"})
    client.post("/api/events/whatsapp-click", json={})

    metrics = client.get("/api/metrics", params={"days": 7}, headers=admin_headers).json()
    assert metrics["totals"] == {
        "revenue": 45000,
        "orders": 3,
        "units": 5,
        "whatsappClicks": 3,
        "averageOrderValue": 15000,
    }
    assert metrics["previousTotals"]["revenue"] == 10000
    assert len(metrics["daily"]) == 7
    assert metrics["daily"][-1]["date"] == today_local().isoformat()
    assert metrics["daily"][-1]["revenue"] == 35000
    assert metrics["daily"][-2]["revenue"] == 10000

    top = metrics["topProducts"]
    assert [p["productId"] for p in top] == ["pantalon-parachute-gris", "pantalon-cargo-verde"]
    assert top[0]["units"] == 4
    assert metrics["topClicked"] == [
        {"productId": "pantalon-cargo-verde", "name": top[1]["name"], "clicks": 2, "units": 1}
    ]
    pantalones = next(c for c in metrics["byCategory"] if c["category"] == "pantalones")
    assert pantalones["revenue"] == 45000


def test_deleted_product_keeps_its_sales(client: TestClient, admin_headers: dict[str, str]) -> None:
    client.post("/api/orders", json={"productId": "pantalon-cargo-verde", "unitPrice": 5000}, headers=admin_headers)
    assert client.delete("/api/products/pantalon-cargo-verde", headers=admin_headers).status_code == 204

    order = client.get("/api/orders", headers=admin_headers).json()[0]
    assert order["productId"] is None
    metrics = client.get("/api/metrics", headers=admin_headers).json()
    assert metrics["topProducts"][0]["productId"] is None
    assert metrics["totals"]["revenue"] == 5000


def test_home_visits(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.post("/api/events/home-visit").status_code == 204
    assert client.post("/api/events/home-visit").status_code == 204

    # Visitas antiguas insertadas directo en la base: una del mes anterior y una de hace dos meses.
    month_start = today_local().replace(day=1)
    previous_month = month_start - timedelta(days=1)
    two_months_ago = previous_month.replace(day=1) - timedelta(days=1)
    db = next(main.app.dependency_overrides[get_db]())
    db.add_all(
        [
            HomeVisit(created_at=local_midnight_utc(previous_month) + timedelta(hours=12)),
            HomeVisit(created_at=local_midnight_utc(two_months_ago) + timedelta(hours=12)),
        ]
    )
    db.commit()

    visits = client.get("/api/metrics", headers=admin_headers).json()["visits"]
    assert visits == {"total": 4, "thisMonth": 2, "previousMonth": 1}
