from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Faq
from app.schemas import FaqCreate, FaqRead, FaqUpdate
from app.security import require_admin

router = APIRouter(prefix="/faqs", tags=["preguntas frecuentes"])

DbSession = Annotated[Session, Depends(get_db)]


def _get_or_404(db: Session, faq_id: int) -> Faq:
    faq = db.get(Faq, faq_id)
    if faq is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pregunta no encontrada")
    return faq


@router.get("")
def list_faqs(db: DbSession) -> list[FaqRead]:
    rows = db.scalars(select(Faq).order_by(Faq.position, Faq.id))
    return [FaqRead.model_validate(f) for f in rows]


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_faq(payload: FaqCreate, db: DbSession) -> FaqRead:
    data = payload.model_dump()
    if data["position"] is None:
        data["position"] = (db.scalar(select(func.max(Faq.position))) or 0) + 1
    faq = Faq(**data)
    db.add(faq)
    db.commit()
    return FaqRead.model_validate(faq)


@router.patch("/{faq_id}", dependencies=[Depends(require_admin)])
def update_faq(faq_id: int, payload: FaqUpdate, db: DbSession) -> FaqRead:
    faq = _get_or_404(db, faq_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(faq, field, value)
    db.commit()
    return FaqRead.model_validate(faq)


@router.delete("/{faq_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_faq(faq_id: int, db: DbSession) -> Response:
    db.delete(_get_or_404(db, faq_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
