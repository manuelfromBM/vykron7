from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Supplier
from app.schemas import SupplierCreate, SupplierRead, SupplierUpdate
from app.security import require_admin

# Todo es solo admin: los datos de proveedores no salen en la tienda.
router = APIRouter(prefix="/suppliers", tags=["proveedores"], dependencies=[Depends(require_admin)])

DbSession = Annotated[Session, Depends(get_db)]


def _get_or_404(db: Session, supplier_id: int) -> Supplier:
    supplier = db.get(Supplier, supplier_id)
    if supplier is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Proveedor no encontrado")
    return supplier


@router.get("")
def list_suppliers(db: DbSession) -> list[SupplierRead]:
    rows = db.scalars(select(Supplier).order_by(func.lower(Supplier.name), Supplier.id))
    return [SupplierRead.model_validate(s) for s in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_supplier(payload: SupplierCreate, db: DbSession) -> SupplierRead:
    supplier = Supplier(**payload.model_dump())
    db.add(supplier)
    db.commit()
    return SupplierRead.model_validate(supplier)


@router.patch("/{supplier_id}")
def update_supplier(supplier_id: int, payload: SupplierUpdate, db: DbSession) -> SupplierRead:
    supplier = _get_or_404(db, supplier_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(supplier, field, value)
    db.commit()
    return SupplierRead.model_validate(supplier)


@router.delete("/{supplier_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_supplier(supplier_id: int, db: DbSession) -> Response:
    db.delete(_get_or_404(db, supplier_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
