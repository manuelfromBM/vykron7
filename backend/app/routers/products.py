from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product, Order
from app.schemas import (
    CATEGORY_LABELS,
    AdminProductRead,
    Category,
    ProductCategory,
    ProductCreate,
    ProductRead,
    ProductUpdate,
)
from app.security import require_admin
from app.stock import sync_stock
from datetime import datetime, timezone, timedelta

router = APIRouter(tags=["productos"])

DbSession = Annotated[Session, Depends(get_db)]


def _get_or_404(db: Session, product_id: str) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Producto no encontrado")
    return product


@router.get("/categories")
def list_categories(db: DbSession) -> list[Category]:
    rows = db.execute(
        select(Product.category, func.count()).where(Product.active.is_(True)).group_by(Product.category)
    )
    counts: dict[str, int] = {category: count for category, count in rows}
    return [
        Category(id=category, label=label, product_count=counts.get(category, 0))
        for category, label in CATEGORY_LABELS.items()
    ]


@router.get("/products")
def list_products(
    db: DbSession,
    category: ProductCategory | None = None,
    size: str | None = None,
    min_price: Annotated[int | None, Query(alias="minPrice", ge=0)] = None,
    max_price: Annotated[int | None, Query(alias="maxPrice", ge=0)] = None,
    tag: str | None = None,
    q: str | None = None,
) -> list[ProductRead]:
    # El id desempata solo si dos productos comparten created_at (el seed los escalona).
    stmt = select(Product).where(Product.active.is_(True)).order_by(Product.created_at, Product.id)
    if category:
        stmt = stmt.where(Product.category == category)
    if min_price is not None:
        stmt = stmt.where(Product.price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.price <= max_price)
    if q:
        stmt = stmt.where(Product.name.ilike(f"%{q}%"))
    products = list(db.scalars(stmt))
    # sizes y tags son columnas JSON; se filtran en Python para no depender de json_each.
    if size:
        products = [p for p in products if size in p.sizes]
    if tag:
        products = [p for p in products if tag in p.tags]
    return [ProductRead.model_validate(p) for p in products]


@router.get("/products/best-sellers")
def best_sellers(db: DbSession, limit: Annotated[int, Query(ge=1, le=30)] = 10) -> list[ProductRead]:
    """Productos activos más vendidos (por unidades). Público: no expone montos.

    Va antes de /products/{product_id} para que "best-sellers" no se tome como id.
    """
    stmt = (
        select(Product)
        .join(Order, Order.product_id == Product.id)
        .where(Product.active.is_(True))
        .group_by(Product.id)
        .order_by(func.sum(Order.quantity).desc(), Product.id)
        .limit(limit)
    )
    return [ProductRead.model_validate(p) for p in db.scalars(stmt)]


@router.get("/products/{product_id}")
def get_product(product_id: str, db: DbSession) -> ProductRead:
    product = _get_or_404(db, product_id)
    if not product.active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Producto no encontrado")
    return ProductRead.model_validate(product)

@router.get("/products/best-sellers")
def best_sellers(db: DbSession, limit: Annotated[int, Query(ge=1, le=30)] = 10, days: Annotated[int, Query(ge=1, le=365)] = 90, ) -> list[ProductRead]:
    units = func.sum(Order.quantity)
    start_date = datetime.now(timezone.utc) - timedelta(days=days)
    stmt = (
        select(Product)
        .join(Order, Order.product_id == Product.id)
        .where(Product.active.is_(True), Order.sold_at >= start_date, )
        .group_by(Product.id)
        .order_by(units.desc())
        .limit(limit)
    )
    return [ProductRead.model_validate(p) for p in db.scalars(stmt)]


@router.get("/admin/products", dependencies=[Depends(require_admin)])
def list_admin_products(db: DbSession) -> list[AdminProductRead]:
    """Igual que /products pero con el precio de costo, que no debe salir en la tienda."""
    products = db.scalars(select(Product).order_by(Product.created_at, Product.id))
    return [AdminProductRead.model_validate(p) for p in products]


@router.get("/admin/products/{product_id}", dependencies=[Depends(require_admin)])
def get_admin_product(product_id: str, db: DbSession) -> AdminProductRead:
    return AdminProductRead.model_validate(_get_or_404(db, product_id))


@router.post("/products", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_product(payload: ProductCreate, db: DbSession) -> AdminProductRead:
    if db.get(Product, payload.id) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Ya existe un producto con ese id")
    product = Product(**payload.model_dump(exclude={"stock"}))
    sync_stock(product, payload.stock)
    db.add(product)
    db.commit()
    return AdminProductRead.model_validate(product)


@router.patch("/products/{product_id}", dependencies=[Depends(require_admin)])
def update_product(product_id: str, payload: ProductUpdate, db: DbSession) -> AdminProductRead:
    product = _get_or_404(db, product_id)
    for field, value in payload.model_dump(exclude_unset=True, exclude={"stock"}).items():
        setattr(product, field, value)
    if payload.model_fields_set & {"sizes", "colors", "stock"}:
        sync_stock(product, payload.stock)
    db.commit()
    return AdminProductRead.model_validate(product)


@router.delete(
    "/products/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
def delete_product(product_id: str, db: DbSession) -> Response:
    db.delete(_get_or_404(db, product_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
