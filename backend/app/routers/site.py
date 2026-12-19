from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import SiteSettings
from app.schemas import SiteSettingsData
from app.security import require_admin

router = APIRouter(prefix="/site", tags=["sitio"])

DbSession = Annotated[Session, Depends(get_db)]

SITE_SETTINGS_ID = 1


def _get_settings(db: Session) -> SiteSettings:
    site = db.get(SiteSettings, SITE_SETTINGS_ID)
    if site is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Configuración del sitio no inicializada")
    return site


@router.get("")
def get_site(db: DbSession) -> SiteSettingsData:
    return SiteSettingsData.model_validate(_get_settings(db))


@router.put("", dependencies=[Depends(require_admin)])
def update_site(payload: SiteSettingsData, db: DbSession) -> SiteSettingsData:
    site = _get_settings(db)
    # exclude_unset: si el formulario no manda show_sold_out, se conserva el valor guardado.
    for field, value in payload.model_dump(mode="json", exclude_unset=True).items():
        setattr(site, field, value)
    db.commit()
    return SiteSettingsData.model_validate(site)
