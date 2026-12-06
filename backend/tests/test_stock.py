from typing import Any

from fastapi.testclient import TestClient

from tests.test_api import NEW_PRODUCT


def _stock(product: dict[str, Any]) -> dict[tuple[str, str], int]:
    return {(item["size"], item["color"]): item["quantity"] for item in product["stock"]}


def test_seed_products_have_every_variant(client: TestClient) -> None:
    product = client.get("/api/products/pantalon-parachute-gris").json()
    assert _stock(product) == {(s, c): 0 for s in ["S", "M", "L"] for c in ["Gris plomo", "Negro"]}


def test_stock_follows_sizes_and_colors(client: TestClient, admin_headers: dict[str, str]) -> None:
    payload = {**NEW_PRODUCT, "sizes": ["S", "M"], "stock": [{"size": "M", "color": "Negro", "quantity": 4}]}
    res = client.post("/api/products", json=payload, headers=admin_headers)
    assert res.status_code == 201
    assert _stock(res.json()) == {("S", "Negro"): 0, ("M", "Negro"): 4}

    # Cambiar otro campo no toca el stock.
    res = client.patch("/api/products/polera-test", json={"price": 1000}, headers=admin_headers)
    assert _stock(res.json()) == {("S", "Negro"): 0, ("M", "Negro"): 4}

    # Quitar una talla elimina sus variantes; un color nuevo parte en 0 y M/Negro se conserva.
    res = client.patch(
        "/api/products/polera-test", json={"sizes": ["M"], "colors": ["Negro", "Blanco"]}, headers=admin_headers
    )
    assert _stock(res.json()) == {("M", "Negro"): 4, ("M", "Blanco"): 0}

    res = client.patch(
        "/api/products/polera-test",
        json={"stock": [{"size": "M", "color": "Blanco", "quantity": 2}]},
        headers=admin_headers,
    )
    assert _stock(res.json()) == {("M", "Negro"): 4, ("M", "Blanco"): 2}


def test_negative_stock_rejected(client: TestClient, admin_headers: dict[str, str]) -> None:
    payload = {**NEW_PRODUCT, "stock": [{"size": "M", "color": "Negro", "quantity": -1}]}
    assert client.post("/api/products", json=payload, headers=admin_headers).status_code == 422


def test_order_takes_and_returns_stock(client: TestClient, admin_headers: dict[str, str]) -> None:
    payload = {**NEW_PRODUCT, "stock": [{"size": "M", "color": "Negro", "quantity": 3}]}
    client.post("/api/products", json=payload, headers=admin_headers)
    sale = {"productId": "polera-test", "size": "M", "color": "Negro", "quantity": 2}

    res = client.post("/api/orders", json=sale, headers=admin_headers)
    assert res.status_code == 201
    assert _stock(client.get("/api/products/polera-test").json())[("M", "Negro")] == 1

    res = client.post("/api/orders", json=sale, headers=admin_headers)
    assert res.status_code == 409
    assert "quedan 1" in res.json()["detail"]

    order_id = client.get("/api/orders", headers=admin_headers).json()[0]["id"]
    assert client.delete(f"/api/orders/{order_id}", headers=admin_headers).status_code == 204
    assert _stock(client.get("/api/products/polera-test").json())[("M", "Negro")] == 3


def test_order_with_unknown_variant_rejected(client: TestClient, admin_headers: dict[str, str]) -> None:
    sale = {"productId": "pantalon-parachute-gris", "size": "M", "color": "Rosado"}
    assert client.post("/api/orders", json=sale, headers=admin_headers).status_code == 422
