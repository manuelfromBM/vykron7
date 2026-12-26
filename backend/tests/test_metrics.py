from datetime import timedelta

from fastapi.testclient import TestClient

from app import main
from app.database import get_db
from app.models import HomeVisit
from app.timeutils import local_midnight_utc, today_local


def test_orders_and_metrics_require_auth(client: TestClient) -> None:
    assert client.get("/api/orders").status_code == 401
    assert client.post("/api/orders", json={"productId": "pantalon-jogger-negro"}).status_code == 401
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
        order["discountReason"] = "Precio de prueba"
        assert client.post("/api/orders", json=order, headers=admin_headers).status_code == 201
    for _ in range(2):
        client.post("/api/events/whatsapp-click", json={"productId": "pantalon-cargo-verde"})
    client.post("/api/events/whatsapp-click", json={})

    metrics = client.get("/api/metrics", params={"days": 7}, headers=admin_headers).json()
    assert metrics["totals"] | {
        "revenue": 45000,
        "orders": 3,
        "units": 5,
        "whatsappClicks": 3,
        "averageOrderValue": 15000,
    } == metrics["totals"]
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
    client.post(
        "/api/orders",
        json={"productId": "pantalon-cargo-verde", "unitPrice": 5000, "discountReason": "Liquidación"},
        headers=admin_headers,
    )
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


def test_cost_price_is_admin_only(client: TestClient, admin_headers: dict[str, str]) -> None:
    res = client.patch("/api/products/pantalon-jogger-negro", json={"costPrice": 4000}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["costPrice"] == 4000
    assert "costPrice" not in client.get("/api/products/pantalon-jogger-negro").json()
    assert all("costPrice" not in p for p in client.get("/api/products").json())
    assert client.get("/api/admin/products").status_code == 401
    admin_product = client.get("/api/admin/products/pantalon-jogger-negro", headers=admin_headers).json()
    assert admin_product["costPrice"] == 4000


def test_discount_needs_reason_and_profit(client: TestClient, admin_headers: dict[str, str]) -> None:
    client.patch("/api/products/pantalon-jogger-negro", json={"costPrice": 4000}, headers=admin_headers)
    price = client.get("/api/products/pantalon-jogger-negro").json()["price"]

    below = {"productId": "pantalon-jogger-negro", "quantity": 2, "unitPrice": 4000}
    res = client.post("/api/orders", json=below, headers=admin_headers)
    assert res.status_code == 422
    assert "motivo" in res.json()["detail"]

    res = client.post(
        "/api/orders", json=below | {"discountReason": "  A precio costo, cliente frecuente "}, headers=admin_headers
    )
    assert res.status_code == 201
    order = res.json()
    assert order["listPrice"] == price
    assert order["unitCost"] == 4000
    assert order["discountReason"] == "A precio costo, cliente frecuente"

    # A precio de lista la glosa se descarta.
    res = client.post(
        "/api/orders", json={"productId": "pantalon-jogger-negro", "discountReason": "x"}, headers=admin_headers
    )
    assert res.json()["discountReason"] == ""

    # Sin costo cargado no entra en la ganancia.
    client.post("/api/orders", json={"productId": "pantalon-cargo-verde"}, headers=admin_headers)

    totals = client.get("/api/metrics", params={"days": 1}, headers=admin_headers).json()["totals"]
    assert totals["discounts"] == (price - 4000) * 2
    assert totals["cost"] == 4000 * 3
    assert totals["profit"] == (4000 * 2 + price) - 4000 * 3
    assert totals["ordersWithoutCost"] == 1


def test_profit_by_day_product_and_category(client: TestClient, admin_headers: dict[str, str]) -> None:
    client.patch("/api/products/pantalon-jogger-negro", json={"costPrice": 4000}, headers=admin_headers)
    product = client.get("/api/products/pantalon-jogger-negro").json()
    yesterday = (today_local() - timedelta(days=1)).isoformat()
    sales = [
        {"productId": product["id"], "quantity": 2, "unitPrice": 10000, "soldOn": yesterday},
        # Bajo costo: ganancia negativa.
        {"productId": product["id"], "quantity": 1, "unitPrice": 3000, "discountReason": "Falla"},
        # Sin costo cargado: no suma ganancia.
        {"productId": "pantalon-cargo-verde", "quantity": 1, "unitPrice": 5000, "discountReason": "x"},
    ]
    for sale in sales:
        sale.setdefault("discountReason", "Precio de prueba")
        assert client.post("/api/orders", json=sale, headers=admin_headers).status_code == 201

    metrics = client.get("/api/metrics", params={"days": 7}, headers=admin_headers).json()
    assert metrics["daily"][-2]["profit"] == 2 * (10000 - 4000)
    assert metrics["daily"][-1]["profit"] == 3000 - 4000

    [top] = metrics["topProfit"]
    assert top["productId"] == product["id"]
    assert top["cost"] == 4000 * 3
    assert top["profit"] == 12000 - 1000

    by_category = {c["category"]: c for c in metrics["byCategory"]}
    assert by_category[product["category"]]["profit"] == 11000
    assert by_category[product["category"]]["cost"] == 12000


def test_batch_metrics(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.get("/api/metrics/batches").status_code == 401
    product_id = "pantalon-parachute-gris"
    product = client.get(f"/api/admin/products/{product_id}", headers=admin_headers).json()
    size, color = product["sizes"][0], product["colors"][0]
    stock = [{"size": size, "color": color, "quantity": 5}]
    client.patch(
        f"/api/products/{product_id}",
        json={"batch": "Lote 1", "costPrice": 4000, "price": 10000, "stock": stock},
        headers=admin_headers,
    )
    last_month = (today_local().replace(day=1) - timedelta(days=1)).isoformat()
    sales = [
        {"productId": product_id, "size": size, "color": color, "quantity": 2, "unitPrice": 10000},
        # Venta a otro precio, el mes anterior.
        {"productId": product_id, "size": size, "color": color, "quantity": 1, "unitPrice": 7000,
         "discountReason": "Precio amigo", "soldOn": last_month},
    ]
    for sale in sales:
        assert client.post("/api/orders", json=sale, headers=admin_headers).status_code == 201

    reports = client.get("/api/metrics/batches", headers=admin_headers).json()
    assert reports[-1]["name"] == ""  # "Sin lote" al final
    lot = next(r for r in reports if r["name"] == "Lote 1")
    expected_stock = sum(row["quantity"] for row in product["stock"]) + 5 - product["stock"][0]["quantity"] - 3
    assert lot["unitsSold"] == 3
    assert lot["stock"] == expected_stock
    assert lot["revenue"] == 27000
    assert lot["profit"] == 27000 - 3 * 4000
    assert lot["totalCost"] == (3 + expected_stock) * 4000
    assert [m["month"] for m in lot["months"]] == [today_local().strftime("%Y-%m"), last_month[:7]]
    assert lot["months"][1]["revenue"] == 7000
    assert lot["months"][0]["profit"] == 20000 - 8000


def test_best_sellers_is_public_and_ranked_by_units(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.get("/api/products/best-sellers").json() == []
    orders = [
        {"productId": "pantalon-cargo-verde", "quantity": 1},
        {"productId": "pantalon-parachute-gris", "quantity": 2},
        {"productId": "pantalon-parachute-gris", "quantity": 1},
    ]
    for order in orders:
        assert client.post("/api/orders", json=order, headers=admin_headers).status_code == 201

    res = client.get("/api/products/best-sellers")
    assert res.status_code == 200
    assert [p["id"] for p in res.json()] == ["pantalon-parachute-gris", "pantalon-cargo-verde"]
    assert "costPrice" not in res.json()[0]
    assert [p["id"] for p in client.get("/api/products/best-sellers?limit=1").json()] == ["pantalon-parachute-gris"]

    # Un producto oculto no aparece aunque tenga ventas.
    client.patch("/api/products/pantalon-parachute-gris", json={"active": False}, headers=admin_headers)
    assert [p["id"] for p in client.get("/api/products/best-sellers").json()] == ["pantalon-cargo-verde"]
