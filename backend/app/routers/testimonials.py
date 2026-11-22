from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Testimonial
from app.schemas import TestimonialCreate, TestimonialRead, TestimonialUpdate
from app.security import require_admin

router = APIRouter(prefix="/testimonials", tags=["testimonios"])

DbSession = Annotated[Session, Depends(get_db)]


def _get_or_404(db: Session, testimonial_id: int) -> Testimonial:
    testimonial = db.get(Testimonial, testimonial_id)
    if testimonial is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Testimonio no encontrado")
    return testimonial


@router.get("")
def list_testimonials(db: DbSession) -> list[TestimonialRead]:
    rows = db.scalars(select(Testimonial).order_by(Testimonial.position, Testimonial.id))
    return [TestimonialRead.model_validate(t) for t in rows]


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_testimonial(payload: TestimonialCreate, db: DbSession) -> TestimonialRead:
    data = payload.model_dump()
    if data["position"] is None:
        data["position"] = (db.scalar(select(func.max(Testimonial.position))) or 0) + 1
    testimonial = Testimonial(**data)
    db.add(testimonial)
    db.commit()
    return TestimonialRead.model_validate(testimonial)


@router.patch("/{testimonial_id}", dependencies=[Depends(require_admin)])
def update_testimonial(testimonial_id: int, payload: TestimonialUpdate, db: DbSession) -> TestimonialRead:
    testimonial = _get_or_404(db, testimonial_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(testimonial, field, value)
    db.commit()
    return TestimonialRead.model_validate(testimonial)


@router.delete(
    "/{testimonial_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
def delete_testimonial(testimonial_id: int, db: DbSession) -> Response:
    db.delete(_get_or_404(db, testimonial_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
