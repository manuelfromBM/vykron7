from typing import Any

from fastapi.testclient import TestClient

NEW_PRODUCT: dict[str, Any] = {
    "id": "polera-test",
    "name": "Polerón Test",
    "category": "camisetas",
    "price": 18990,
    "compareAtPrice": 21990,
    "tags": ["Nuevo"],
    "sizes": ["M"],
    "colors": ["Negro"],
    "images": ["https://picsum.photos/seed/test/640/800"],
    "description": "Prueba",
    "materials": "Algodón",
}


def test_seed_and_list(client: TestClient) -> None:
    res = client.get("/api/products")
    assert res.status_code == 200
    assert len(res.json()) == 16
    assert res.json()[0]["id"] == "pantalon-cargo-verde"


def test_camel_case_response(client: TestClient) -> None:
    product = client.get("/api/products/pantalon-parachute-gris").json()
    assert product["compareAtPrice"] == 27990
    assert "compare_at_price" not in product


def test_filters(client: TestClient) -> None:
    gorras = client.get("/api/products", params={"category": "gorras"}).json()
    assert {p["category"] for p in gorras} == {"gorras"}

    xs = client.get("/api/products", params={"size": "XS"}).json()
    assert xs and all("XS" in p["sizes"] for p in xs)

    cheap = client.get("/api/products", params={"maxPrice": 15000}).json()
    assert cheap and all(p["price"] <= 15000 for p in cheap)


def test_categories(client: TestClient) -> None:
    cats = client.get("/api/categories").json()
    assert [c["id"] for c in cats] == ["pantalones", "chaquetas", "gorras", "camisetas", "bermudas", "zapatillas"]
    counts = {c["id"]: c["productCount"] for c in cats}
    assert counts == {"pantalones": 4, "chaquetas": 4, "gorras": 4, "camisetas": 4, "bermudas": 0, "zapatillas": 0}


def test_not_found(client: TestClient) -> None:
    assert client.get("/api/products/no-existe").status_code == 404


def test_writes_require_auth(client: TestClient) -> None:
    assert client.post("/api/products", json=NEW_PRODUCT).status_code == 401
    assert client.put("/api/site", json={}).status_code == 401
    assert client.post("/api/testimonials", json={}).status_code == 401
    assert client.delete("/api/faqs/1").status_code == 401
    assert client.get("/api/newsletter/subscribers").status_code == 401


def test_product_crud(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.post("/api/products", json=NEW_PRODUCT, headers=admin_headers).status_code == 201
    assert client.post("/api/products", json=NEW_PRODUCT, headers=admin_headers).status_code == 409

    res = client.patch("/api/products/polera-test", json={"price": 15990}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["price"] == 15990
    assert res.json()["compareAtPrice"] == 21990

    res = client.patch("/api/products/polera-test", json={"compareAtPrice": None}, headers=admin_headers)
    assert res.json()["compareAtPrice"] is None

    assert client.delete("/api/products/polera-test", headers=admin_headers).status_code == 204
    assert client.get("/api/products/polera-test").status_code == 404


def test_invalid_product_rejected(client: TestClient, admin_headers: dict[str, str]) -> None:
    bad = {**NEW_PRODUCT, "category": "zapatos"}
    assert client.post("/api/products", json=bad, headers=admin_headers).status_code == 422


def test_site_settings(client: TestClient, admin_headers: dict[str, str]) -> None:
    site = client.get("/api/site").json()
    assert site["brandName"] == "Vykron7"

    updated = {**site, "brandName": "Vykron8", "whatsappNumber": "56987654321"}
    res = client.put("/api/site", json=updated, headers=admin_headers)
    assert res.status_code == 200
    assert client.get("/api/site").json()["brandName"] == "Vykron8"

    bad = {**site, "whatsappNumber": "+56 9 1234"}
    assert client.put("/api/site", json=bad, headers=admin_headers).status_code == 422


def test_show_sold_out_setting(client: TestClient, admin_headers: dict[str, str]) -> None:
    site = client.get("/api/site").json()
    assert site["showSoldOut"] is True

    res = client.put("/api/site", json={**site, "showSoldOut": False}, headers=admin_headers)
    assert res.status_code == 200
    assert client.get("/api/site").json()["showSoldOut"] is False

    # El formulario de datos del sitio no manda el campo: debe conservarse.
    without_flag = {key: value for key, value in site.items() if key != "showSoldOut"}
    assert client.put("/api/site", json=without_flag, headers=admin_headers).status_code == 200
    assert client.get("/api/site").json()["showSoldOut"] is False


def test_testimonials_crud(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert len(client.get("/api/testimonials").json()) == 3
    new = {"name": "Ana", "text": "Buenísimo", "avatar": "https://picsum.photos/seed/ana/120/120"}
    created = client.post("/api/testimonials", json=new, headers=admin_headers).json()
    assert client.get("/api/testimonials").json()[-1]["id"] == created["id"]

    res = client.patch(f"/api/testimonials/{created['id']}", json={"position": -1}, headers=admin_headers)
    assert client.get("/api/testimonials").json()[0]["id"] == created["id"]

    res = client.patch(f"/api/testimonials/{created['id']}", json={"text": "Excelente"}, headers=admin_headers)
    assert res.json()["text"] == "Excelente"
    assert client.delete(f"/api/testimonials/{created['id']}", headers=admin_headers).status_code == 204
    assert len(client.get("/api/testimonials").json()) == 3


def test_customer_photos_crud(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.get("/api/customer-photos").json() == []
    image = "https://res.cloudinary.com/demo/image/upload/cliente.jpg"
    assert client.post("/api/customer-photos", json={"image": image}).status_code == 401

    first = client.post("/api/customer-photos", json={"image": image}, headers=admin_headers).json()
    assert first["name"] == "" and first["caption"] == ""
    second = client.post(
        "/api/customer-photos",
        json={"image": image, "name": "@cami", "caption": "Polerón Coach"},
        headers=admin_headers,
    ).json()
    assert [p["id"] for p in client.get("/api/customer-photos").json()] == [first["id"], second["id"]]

    res = client.patch(f"/api/customer-photos/{second['id']}", json={"position": -1}, headers=admin_headers)
    assert res.json()["caption"] == "Polerón Coach"
    assert client.get("/api/customer-photos").json()[0]["id"] == second["id"]

    assert client.delete(f"/api/customer-photos/{first['id']}", headers=admin_headers).status_code == 204
    assert client.delete(f"/api/customer-photos/{first['id']}", headers=admin_headers).status_code == 404
    assert len(client.get("/api/customer-photos").json()) == 1


def test_faqs_crud(client: TestClient, admin_headers: dict[str, str]) -> None:
    faqs = client.get("/api/faqs").json()
    assert len(faqs) == 5
    first = faqs[0]["id"]
    res = client.patch(f"/api/faqs/{first}", json={"answer": "Nueva respuesta"}, headers=admin_headers)
    assert res.json()["answer"] == "Nueva respuesta"
    created = client.post("/api/faqs", json={"question": "¿Hola?", "answer": "Sí"}, headers=admin_headers)
    assert created.status_code == 201
    assert client.delete(f"/api/faqs/{first}", headers=admin_headers).status_code == 204
    assert client.get("/api/faqs").json()[-1]["question"] == "¿Hola?"


def test_newsletter(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.post("/api/newsletter/subscribe", json={"email": "Hola@Correo.cl"}).status_code == 201
    assert client.post("/api/newsletter/subscribe", json={"email": "hola@correo.cl"}).status_code == 200
    assert client.post("/api/newsletter/subscribe", json={"email": "no-es-correo"}).status_code == 422

    subs = client.get("/api/newsletter/subscribers", headers=admin_headers).json()
    assert [s["email"] for s in subs] == ["hola@correo.cl"]
    assert client.delete(f"/api/newsletter/subscribers/{subs[0]['id']}", headers=admin_headers).status_code == 204


def test_batch_is_admin_only(client: TestClient, admin_headers: dict[str, str]) -> None:
    product_id = "pantalon-jogger-negro"
    assert client.get(f"/api/admin/products/{product_id}", headers=admin_headers).json()["batch"] == ""
    res = client.patch(f"/api/products/{product_id}", json={"batch": "Lote 3 - marzo"}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["batch"] == "Lote 3 - marzo"
    assert "batch" not in client.get(f"/api/products/{product_id}").json()
    assert all("batch" not in p for p in client.get("/api/products").json())
    assert client.patch(f"/api/products/{product_id}", json={"batch": "x" * 101}, headers=admin_headers).status_code == 422


def test_suppliers_crud(client: TestClient, admin_headers: dict[str, str]) -> None:
    assert client.get("/api/suppliers").status_code == 401
    assert client.post("/api/suppliers", json={"name": "X"}).status_code == 401
    assert client.get("/api/suppliers", headers=admin_headers).json() == []

    res = client.post(
        "/api/suppliers",
        json={"name": "Textiles Sur", "contactName": "Ana", "phone": "+56911112222", "notes": "Jeans a $8.000"},
        headers=admin_headers,
    )
    assert res.status_code == 201
    supplier = res.json()
    assert supplier["contactName"] == "Ana"
    assert supplier["email"] == ""
    assert client.post("/api/suppliers", json={"name": ""}, headers=admin_headers).status_code == 422

    res = client.patch(f"/api/suppliers/{supplier['id']}", json={"email": "ventas@sur.cl"}, headers=admin_headers)
    assert res.json()["email"] == "ventas@sur.cl"
    assert res.json()["name"] == "Textiles Sur"
    assert client.patch(f"/api/suppliers/{supplier['id']}", json={"name": ""}, headers=admin_headers).status_code == 422

    assert client.delete(f"/api/suppliers/{supplier['id']}", headers=admin_headers).status_code == 204
    assert client.get("/api/suppliers", headers=admin_headers).json() == []
    assert client.delete(f"/api/suppliers/{supplier['id']}", headers=admin_headers).status_code == 404


def test_inactive_product_hidden_from_store(client: TestClient, admin_headers: dict[str, str]) -> None:
    payload = {**NEW_PRODUCT, "images": [], "active": False}
    res = client.post("/api/products", json=payload, headers=admin_headers)
    assert res.status_code == 201
    assert res.json()["active"] is False
    assert res.json()["images"] == []

    product_id = payload["id"]
    assert client.get(f"/api/products/{product_id}").status_code == 404
    assert all(p["id"] != product_id for p in client.get("/api/products").json())
    camisetas = next(c for c in client.get("/api/categories").json() if c["id"] == "camisetas")
    assert camisetas["productCount"] == 4
    admin_ids = [p["id"] for p in client.get("/api/admin/products", headers=admin_headers).json()]
    assert product_id in admin_ids

    res = client.patch(f"/api/products/{product_id}", json={"active": True}, headers=admin_headers)
    assert res.json()["active"] is True
    assert client.get(f"/api/products/{product_id}").status_code == 200
    assert "active" not in client.get(f"/api/products/{product_id}").json()


def test_site_social_posts(client: TestClient, admin_headers: dict[str, str]) -> None:
    site = client.get("/api/site").json()
    assert site["socialPosts"] == []

    posts = [
        "https://www.instagram.com/p/ABC123xyz/?igsh=abc",
        "https://instagram.com/vykron7/reels/DEF-456/",
        "https://www.tiktok.com/@vykron7/video/7234567890123456789?is_from_webapp=1",
    ]
    res = client.put("/api/site", json={**site, "socialPosts": posts}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["socialPosts"] == [
        "https://www.instagram.com/p/ABC123xyz/",
        "https://www.instagram.com/reel/DEF-456/",
        "https://www.tiktok.com/@vykron7/video/7234567890123456789",
    ]

    # Sin socialPosts en el payload se conservan los guardados.
    without_posts = {key: value for key, value in site.items() if key != "socialPosts"}
    assert client.put("/api/site", json=without_posts, headers=admin_headers).status_code == 200
    assert len(client.get("/api/site").json()["socialPosts"]) == 3

    for bad in (["https://vm.tiktok.com/ZMabc/"], ["https://www.instagram.com/vykron7/"], ["https://example.com"]):
        assert client.put("/api/site", json={**site, "socialPosts": bad}, headers=admin_headers).status_code == 422
    too_many = [f"https://www.instagram.com/p/post{i}/" for i in range(13)]
    assert client.put("/api/site", json={**site, "socialPosts": too_many}, headers=admin_headers).status_code == 422


def test_site_show_newsletter(client: TestClient, admin_headers: dict[str, str]) -> None:
    site = client.get("/api/site").json()
    assert site["showNewsletter"] is True

    assert client.put("/api/site", json={**site, "showNewsletter": False}, headers=admin_headers).status_code == 200
    assert client.get("/api/site").json()["showNewsletter"] is False

    # El formulario del sitio no manda el flag: se conserva el valor guardado.
    without_flag = {key: value for key, value in site.items() if key != "showNewsletter"}
    assert client.put("/api/site", json=without_flag, headers=admin_headers).status_code == 200
    assert client.get("/api/site").json()["showNewsletter"] is False
