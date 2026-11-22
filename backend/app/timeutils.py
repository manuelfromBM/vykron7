"""La base guarda fechas UTC sin zona horaria; aquí se traducen a la zona de la tienda."""

from datetime import UTC, date, datetime, time
from zoneinfo import ZoneInfo

from app.config import settings


def store_tz() -> ZoneInfo:
    return ZoneInfo(settings.timezone)


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def today_local() -> date:
    return datetime.now(store_tz()).date()


def local_midnight_utc(day: date) -> datetime:
    """Inicio del día `day` en la zona de la tienda, como UTC sin zona."""
    return datetime.combine(day, time.min, store_tz()).astimezone(UTC).replace(tzinfo=None)


def to_local_date(value: datetime) -> date:
    return value.replace(tzinfo=UTC).astimezone(store_tz()).date()
