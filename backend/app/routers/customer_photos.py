from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import CustomerPhoto
from app.schemas import CustomerPhotoCreate, CustomerPhotoRead, CustomerPhotoUpdate
from app.security import require_admin

router = APIRouter(prefix="/customer-photos", tags=["pasarela de clientes"])

DbSession = Annotated[Session, Depends(get_db)]


def _get_or_404(db: Session, photo_id: int) -> CustomerPhoto:
    photo = db.get(CustomerPhoto, photo_id)
    if photo is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Foto no encontrada")
    return photo


@router.get("")
def list_customer_photos(db: DbSession) -> list[CustomerPhotoRead]:
    rows = db.scalars(select(CustomerPhoto).order_by(CustomerPhoto.position, CustomerPhoto.id))
    return [CustomerPhotoRead.model_validate(photo) for photo in rows]


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_customer_photo(payload: CustomerPhotoCreate, db: DbSession) -> CustomerPhotoRead:
    data = payload.model_dump()
    if data["position"] is None:
        data["position"] = (db.scalar(select(func.max(CustomerPhoto.position))) or 0) + 1
    photo = CustomerPhoto(**data)
    db.add(photo)
    db.commit()
    return CustomerPhotoRead.model_validate(photo)


@router.patch("/{photo_id}", dependencies=[Depends(require_admin)])
def update_customer_photo(photo_id: int, payload: CustomerPhotoUpdate, db: DbSession) -> CustomerPhotoRead:
    photo = _get_or_404(db, photo_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(photo, field, value)
    db.commit()
    return CustomerPhotoRead.model_validate(photo)


@router.delete("/{photo_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_customer_photo(photo_id: int, db: DbSession) -> Response:
    db.delete(_get_or_404(db, photo_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
