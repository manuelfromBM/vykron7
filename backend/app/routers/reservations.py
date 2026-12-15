import secrets
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Order, Product, Reservation, ReservationItem
from app.schemas import (
    PublicReservation,
    ReservationComplete,
    ReservationCreate,
    ReservationSaleLine,
    ReservationItemRead,
    ReservationRead,
    ReservationUpdate,
)
from app.security import require_admin
from app.stock import return_stock, take_stock
from app.timeutils import today_local, utc_now

router = APIRouter(prefix="/reservations", tags=["reservas"], dependencies=[Depends(require_admin)])
# Link que se le comparte al cliente; sin sesión, identificado solo por el código aleatorio.
public_router = APIRouter(prefix="/public/reservations", tags=["reservas"])

DbSession = Annotated[Session, Depends(get_db)]

ACTIVE = "activa"


def _summary(reservation: Reservation) -> dict[str, object]:
    items = [ReservationItemRead.model_validate(item) for item in reservation.items]
    expired = (
        reservation.status == ACTIVE
        and reservation.expires_on is not None
        and reservation.expires_on < today_local()
    )
    return {
        "items": items,
        "total_units": sum(item.quantity for item in items),
        "total": sum(item.quantity * item.unit_price for item in items),
        "expired": expired,
    }


def _attrs(reservation: Reservation) -> dict[str, object]:
    return {
        "id": reservation.id,
        "code": reservation.code,
        "customer_name": reservation.customer_name,
        "customer_phone": reservation.customer_phone,
        "note": reservation.note,
        "expires_on": reservation.expires_on,
        "status": reservation.status,
        "created_at": reservation.created_at,
        "closed_at": reservation.closed_at,
    }


def _read(reservation: Reservation) -> ReservationRead:
    return ReservationRead.model_validate({**_attrs(reservation), **_summary(reservation)})


def _get_or_404(db: Session, reservation_id: int) -> Reservation:
    reservation = db.get(Reservation, reservation_id)
    if reservation is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Reserva no encontrada")
    return reservation


def _require_active(reservation: Reservation) -> None:
    if reservation.status != ACTIVE:
        raise HTTPException(status.HTTP_409_CONFLICT, f"La reserva ya está {reservation.status}")


def _release_stock(db: Session, reservation: Reservation) -> None:
    for item in reservation.items:
        return_stock(db, item.product_id, item.size, item.color, item.quantity, reservation.created_at)


@router.get("")
def list_reservations(db: DbSession) -> list[ReservationRead]:
    reservations = db.scalars(select(Reservation).order_by(Reservation.created_at.desc(), Reservation.id.desc()))
    return [_read(r) for r in reservations]


@router.get("/{reservation_id}")
def get_reservation(reservation_id: int, db: DbSession) -> ReservationRead:
    return _read(_get_or_404(db, reservation_id))


@router.post("", status_code=status.HTTP_201_CREATED)
def create_reservation(payload: ReservationCreate, db: DbSession) -> ReservationRead:
    if payload.expires_on is not None and payload.expires_on < today_local():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "La fecha límite no puede ser pasada")
    reservation = Reservation(
        code=secrets.token_urlsafe(12),
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        note=payload.note,
        expires_on=payload.expires_on,
        status=ACTIVE,
        created_at=utc_now(),
    )
    for line in payload.items:
        product = db.get(Product, line.product_id)
        if product is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"Producto no encontrado: {line.product_id}")
        # Aparta las unidades; si alguna línea falla, el rollback de la sesión deshace las anteriores.
        take_stock(db, product, line.size, line.color, line.quantity)
        reservation.items.append(
            ReservationItem(
                product_id=product.id,
                product_name=product.name,
                category=product.category,
                image=product.images[0] if product.images else "",
                size=line.size,
                color=line.color,
                quantity=line.quantity,
                unit_price=product.price if line.unit_price is None else line.unit_price,
            )
        )
    db.add(reservation)
    db.commit()
    return _read(reservation)


@router.patch("/{reservation_id}")
def update_reservation(reservation_id: int, payload: ReservationUpdate, db: DbSession) -> ReservationRead:
    reservation = _get_or_404(db, reservation_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(reservation, field, value)
    db.commit()
    return _read(reservation)


@router.post("/{reservation_id}/cancel")
def cancel_reservation(reservation_id: int, db: DbSession) -> ReservationRead:
    """Libera las unidades apartadas."""
    reservation = _get_or_404(db, reservation_id)
    _require_active(reservation)
    _release_stock(db, reservation)
    reservation.status = "cancelada"
    reservation.closed_at = utc_now()
    db.commit()
    return _read(reservation)


def _sale_lines(reservation: Reservation, payload: ReservationComplete) -> list[ReservationSaleLine]:
    """Valida las líneas pedidas y completa los productos que no vienen con su precio de reserva."""
    items = reservation.items
    by_item: dict[int, list[ReservationSaleLine]] = {}
    for line in payload.lines:
        if line.item_index >= len(items):
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Producto de la reserva inválido")
        item = items[line.item_index]
        reason = line.discount_reason.strip()
        if line.unit_price < item.unit_price and not reason:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                f"{item.product_name}: indica el motivo de vender bajo {item.unit_price}",
            )
        # Sin rebaja la glosa no aplica.
        line = line.model_copy(update={"discount_reason": reason if line.unit_price < item.unit_price else ""})
        by_item.setdefault(line.item_index, []).append(line)

    result: list[ReservationSaleLine] = []
    for index, item in enumerate(items):
        lines = by_item.get(index)
        if lines is None:
            result.append(ReservationSaleLine(item_index=index, quantity=item.quantity, unit_price=item.unit_price))
            continue
        if sum(line.quantity for line in lines) != item.quantity:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                f"{item.product_name}: las unidades vendidas deben sumar {item.quantity}",
            )
        result.extend(lines)
    return result


@router.post("/{reservation_id}/complete")
def complete_reservation(
    reservation_id: int, db: DbSession, payload: ReservationComplete | None = None
) -> ReservationRead:
    """Registra las ventas. Cada unidad puede ir a otro precio con su motivo; el stock ya se descontó al reservar."""
    reservation = _get_or_404(db, reservation_id)
    _require_active(reservation)
    lines = _sale_lines(reservation, payload or ReservationComplete())
    now = utc_now()
    for line in lines:
        item = reservation.items[line.item_index]
        product = db.get(Product, item.product_id) if item.product_id else None
        db.add(
            Order(
                product_id=item.product_id,
                product_name=item.product_name,
                category=item.category,
                size=item.size,
                color=item.color,
                quantity=line.quantity,
                unit_price=line.unit_price,
                # El precio acordado en la reserva es el de lista; lo que baje de ahí es descuento.
                list_price=item.unit_price,
                discount_reason=line.discount_reason,
                unit_cost=product.cost_price if product else None,
                customer_name=reservation.customer_name,
                note=f"Reserva #{reservation.id}",
                sold_at=now,
                created_at=now,
            )
        )
    reservation.status = "vendida"
    reservation.closed_at = now
    db.commit()
    return _read(reservation)


@router.delete("/{reservation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reservation(reservation_id: int, db: DbSession) -> Response:
    """Si estaba activa devuelve el stock. Si estaba vendida, las ventas creadas se mantienen."""
    reservation = _get_or_404(db, reservation_id)
    if reservation.status == ACTIVE:
        _release_stock(db, reservation)
    db.delete(reservation)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@public_router.get("/{code}")
def get_public_reservation(code: str, db: DbSession) -> PublicReservation:
    reservation = db.scalar(select(Reservation).where(Reservation.code == code))
    if reservation is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Reserva no encontrada")
    return PublicReservation.model_validate({**_attrs(reservation), **_summary(reservation)})
