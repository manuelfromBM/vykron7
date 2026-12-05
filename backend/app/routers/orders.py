from datetime import UTC, datetime, time
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Order, Product, ProductStock
from app.schemas import OrderCreate, OrderRead
from app.security import require_admin
from app.timeutils import store_tz, today_local, utc_now

router = APIRouter(prefix="/orders", tags=["pedidos"], dependencies=[Depends(require_admin)])

DbSession = Annotated[Session, Depends(get_db)]


def _sold_at(payload: OrderCreate) -> datetime:
    today = today_local()
    if payload.sold_on is None or payload.sold_on == today:
        return utc_now()
    if payload.sold_on > today:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "La fecha de venta no puede ser futura")
    # Sin hora exacta: mediodía local, para que caiga en el día correcto en cualquier zona.
    noon = datetime.combine(payload.sold_on, time(12), store_tz())
    return noon.astimezone(UTC).replace(tzinfo=None)


def _take_stock(db: Session, product: Product, payload: OrderCreate) -> None:
    # Sin talla ni color no hay variante que descontar (ventas cargadas directo por la API).
    if not payload.size and not payload.color:
        return
    row = next((r for r in product.stock if r.size == payload.size and r.color == payload.color), None)
    if row is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Esa talla y color no existen en el producto")
    # Descuento atómico: si otra venta se llevó las unidades entretanto, no se actualiza ninguna fila.
    remaining = db.scalar(
        update(ProductStock)
        .where(ProductStock.id == row.id, ProductStock.quantity >= payload.quantity)
        .values(quantity=ProductStock.quantity - payload.quantity)
        .returning(ProductStock.quantity)
    )
    if remaining is None:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Stock insuficiente: quedan {row.quantity} unidades")


@router.get("")
def list_orders(db: DbSession, limit: Annotated[int, Query(ge=1, le=500)] = 100) -> list[OrderRead]:
    orders = db.scalars(select(Order).order_by(Order.sold_at.desc(), Order.id.desc()).limit(limit))
    return [OrderRead.model_validate(o) for o in orders]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: DbSession) -> OrderRead:
    product = db.get(Product, payload.product_id)
    if product is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Producto no encontrado")
    order = Order(
        product_id=product.id,
        product_name=product.name,
        category=product.category,
        size=payload.size,
        color=payload.color,
        quantity=payload.quantity,
        unit_price=product.price if payload.unit_price is None else payload.unit_price,
        customer_name=payload.customer_name,
        note=payload.note,
        sold_at=_sold_at(payload),
    )
    _take_stock(db, product, payload)
    db.add(order)
    db.commit()
    return OrderRead.model_validate(order)


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(order_id: int, db: DbSession) -> Response:
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pedido no encontrado")
    # Devuelve las unidades a la variante, salvo que la venta sea anterior a ella y no la haya descontado.
    db.execute(
        update(ProductStock)
        .where(
            ProductStock.product_id == order.product_id,
            ProductStock.size == order.size,
            ProductStock.color == order.color,
            ProductStock.created_at <= order.created_at,
        )
        .values(quantity=ProductStock.quantity + order.quantity)
    )
    db.delete(order)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
