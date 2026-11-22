from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import NewsletterSubscriber
from app.schemas import NewsletterSubscribe, NewsletterSubscriberRead, OkResponse
from app.security import require_admin

router = APIRouter(prefix="/newsletter", tags=["newsletter"])

DbSession = Annotated[Session, Depends(get_db)]


@router.post("/subscribe", status_code=status.HTTP_201_CREATED)
def subscribe(payload: NewsletterSubscribe, db: DbSession, response: Response) -> OkResponse:
    email = payload.email.lower()
    if db.scalar(select(NewsletterSubscriber).where(NewsletterSubscriber.email == email)):
        response.status_code = status.HTTP_200_OK
        return OkResponse()
    db.add(NewsletterSubscriber(email=email))
    db.commit()
    return OkResponse()


@router.get("/subscribers", dependencies=[Depends(require_admin)])
def list_subscribers(db: DbSession) -> list[NewsletterSubscriberRead]:
    subscribers = db.scalars(select(NewsletterSubscriber).order_by(NewsletterSubscriber.created_at))
    return [NewsletterSubscriberRead.model_validate(s) for s in subscribers]


@router.delete(
    "/subscribers/{subscriber_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
def delete_subscriber(subscriber_id: int, db: DbSession) -> Response:
    subscriber = db.get(NewsletterSubscriber, subscriber_id)
    if subscriber is not None:
        db.delete(subscriber)
        db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
