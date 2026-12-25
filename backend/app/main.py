from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine, upgrade_schema
from app.routers import auth, customer_photos, faqs, metrics, newsletter, orders, products, reservations, site, suppliers, testimonials, uploads
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    Base.metadata.create_all(engine)
    upgrade_schema(engine)
    with SessionLocal() as db:
        seed_database(db)
    yield


app = FastAPI(title="Vykron7 API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (
    auth.router,
    products.router,
    newsletter.router,
    site.router,
    testimonials.router,
    customer_photos.router,
    faqs.router,
    suppliers.router,
    orders.router,
    reservations.router,
    reservations.public_router,
    metrics.router,
    uploads.router,
):
    app.include_router(router, prefix="/api")


@app.get("/api/health", tags=["sistema"])
def health() -> dict[str, str]:
    return {"status": "ok"}
