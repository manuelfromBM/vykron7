from collections.abc import Iterable
from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models import Product, ProductStock
from app.schemas import StockItem


def sync_stock(product: Product, quantities: Iterable[StockItem] | None = None) -> None:
    """Deja una fila de stock por cada combinación de talla y color del producto.

    Las combinaciones que siguen existiendo conservan su cantidad salvo que `quantities` la cambie,
    las nuevas parten en 0 y las que ya no corresponden se eliminan.
    """
    given = {(item.size, item.color): item.quantity for item in quantities or []}
    current = {(row.size, row.color): row for row in product.stock}
    rows: list[ProductStock] = []
    for size in dict.fromkeys(product.sizes):
        for color in dict.fromkeys(product.colors):
            row = current.get((size, color)) or ProductStock(size=size, color=color, quantity=0)
            row.quantity = given.get((size, color), row.quantity)
            rows.append(row)
    product.stock = rows


def take_stock(db: Session, product: Product, size: str, color: str, quantity: int) -> None:
    """Descuenta unidades de una variante. 422 si la variante no existe, 409 si no alcanza."""
    row = next((r for r in product.stock if r.size == size and r.color == color), None)
    if row is None:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, f"{product.name}: esa talla y color no existen en el producto"
        )
    # Descuento atómico: si otra venta se llevó las unidades entretanto, no se actualiza ninguna fila.
    remaining = db.scalar(
        update(ProductStock)
        .where(ProductStock.id == row.id, ProductStock.quantity >= quantity)
        .values(quantity=ProductStock.quantity - quantity)
        .returning(ProductStock.quantity)
    )
    if remaining is None:
        db.refresh(row)
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"Stock insuficiente de {product.name} ({size} / {color}): quedan {row.quantity} unidades",
        )


def return_stock(
    db: Session, product_id: str | None, size: str, color: str, quantity: int, taken_at: datetime
) -> None:
    """Devuelve unidades a la variante, salvo que esta sea posterior a `taken_at` y nunca se le descontaron."""
    db.execute(
        update(ProductStock)
        .where(
            ProductStock.product_id == product_id,
            ProductStock.size == size,
            ProductStock.color == color,
            ProductStock.created_at <= taken_at,
        )
        .values(quantity=ProductStock.quantity + quantity)
    )
