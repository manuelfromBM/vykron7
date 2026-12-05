"""Carga el contenido inicial (copiado del frontend) en las tablas que estén vacías."""

import json
from datetime import timedelta
from pathlib import Path

from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Faq, Product, SiteSettings, Testimonial
from app.routers.site import SITE_SETTINGS_ID
from app.schemas import FaqCreate, ProductCreate, SiteSettingsData, TestimonialCreate
from app.stock import sync_stock
from app.timeutils import utc_now

_DATA_DIR = Path(__file__).parent


class _SeedContent(BaseModel):
    site: SiteSettingsData
    testimonials: list[TestimonialCreate]
    faqs: list[FaqCreate]


def _load_products() -> list[ProductCreate]:
    raw = json.loads((_DATA_DIR / "seed_products.json").read_text(encoding="utf-8"))
    return [ProductCreate.model_validate(item) for item in raw]


def _load_content() -> _SeedContent:
    return _SeedContent.model_validate_json((_DATA_DIR / "seed_content.json").read_text(encoding="utf-8"))


def seed_database(db: Session) -> None:
    content = _load_content()

    if db.scalar(select(Product.id).limit(1)) is None:
        # created_at escalonado: el catálogo se ordena por fecha y así conserva el orden del JSON.
        now = utc_now()
        for index, item in enumerate(_load_products()):
            product = Product(**item.model_dump(exclude={"stock"}), created_at=now + timedelta(microseconds=index))
            sync_stock(product, item.stock)
            db.add(product)

    # Productos creados antes de que existiera el stock: se les crean sus variantes en 0.
    for product in db.scalars(select(Product).where(~Product.stock.any())):
        sync_stock(product)

    if db.get(SiteSettings, SITE_SETTINGS_ID) is None:
        db.add(SiteSettings(id=SITE_SETTINGS_ID, **content.site.model_dump(mode="json")))

    if db.scalar(select(Testimonial.id).limit(1)) is None:
        db.add_all(
            Testimonial(**{**item.model_dump(), "position": index})
            for index, item in enumerate(content.testimonials)
        )

    if db.scalar(select(Faq.id).limit(1)) is None:
        db.add_all(Faq(**{**item.model_dump(), "position": index}) for index, item in enumerate(content.faqs))

    db.commit()


if __name__ == "__main__":
    from app.database import Base, SessionLocal, engine

    Base.metadata.create_all(engine)
    with SessionLocal() as session:
        seed_database(session)
    print("Base de datos inicializada.")
