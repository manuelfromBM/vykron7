from collections.abc import Iterator
from sqlite3 import Connection as SQLiteConnection
from typing import Any

from sqlalchemy import Engine, create_engine, event, inspect, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings


def _enable_sqlite_foreign_keys(dbapi_connection: SQLiteConnection, _record: Any) -> None:
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


def _create_engine(database_url: str) -> Engine:
    url = make_url(database_url)
    if url.get_backend_name() == "sqlite":
        sqlite_engine = create_engine(url, connect_args={"check_same_thread": False})
        event.listen(sqlite_engine, "connect", _enable_sqlite_foreign_keys)
        return sqlite_engine
    # `postgresql://` (como lo entrega Neon) usaría psycopg2; se fuerza psycopg 3.
    if url.drivername == "postgresql":
        url = url.set(drivername="postgresql+psycopg")
    # pre_ping: Neon cierra las conexiones inactivas y la siguiente consulta fallaría.
    return create_engine(url, pool_pre_ping=True, pool_recycle=300)


engine = _create_engine(settings.database_url)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


# Columnas agregadas después de que la tabla ya existía en producción. create_all no altera
# tablas existentes, así que se agregan aquí. Solo columnas nullable o con default.
_ADDED_COLUMNS: dict[str, dict[str, str]] = {
    "products": {
        "cost_price": "INTEGER",
        "batch": "VARCHAR(100) NOT NULL DEFAULT ''",
        "active": "BOOLEAN NOT NULL DEFAULT TRUE",
    },
    "site_settings": {
        "show_sold_out": "BOOLEAN NOT NULL DEFAULT TRUE",
        "social_posts": "JSON NOT NULL DEFAULT '[]'",
        "show_newsletter": "BOOLEAN NOT NULL DEFAULT TRUE",
    },
    "orders": {
        "list_price": "INTEGER",
        "discount_reason": "TEXT NOT NULL DEFAULT ''",
        "unit_cost": "INTEGER",
    },
}


def upgrade_schema(target: Engine) -> None:
    """Agrega las columnas nuevas que falten. Idempotente: no toca las que ya existen."""
    inspector = inspect(target)
    with target.begin() as conn:
        for table, columns in _ADDED_COLUMNS.items():
            if not inspector.has_table(table):
                continue
            existing = {column["name"] for column in inspector.get_columns(table)}
            for name, ddl in columns.items():
                if name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}"))


def get_db() -> Iterator[Session]:
    with SessionLocal() as db:
        yield db
