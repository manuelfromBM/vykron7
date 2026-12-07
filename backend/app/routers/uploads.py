import hashlib
import time

from fastapi import APIRouter, Depends, HTTPException, status

from app.config import settings
from app.schemas import UploadSignature
from app.security import require_admin

router = APIRouter(tags=["uploads"], dependencies=[Depends(require_admin)])


def sign_params(params: dict[str, str | int], api_secret: str) -> str:
    """Firma de Cloudinary: parámetros ordenados como `k=v&k=v`, más el secreto, en SHA-1.

    https://cloudinary.com/documentation/authentication_signatures
    """
    to_sign = "&".join(f"{key}={params[key]}" for key in sorted(params))
    return hashlib.sha1(f"{to_sign}{api_secret}".encode()).hexdigest()


@router.post("/uploads/signature")
def upload_signature() -> UploadSignature:
    """Firma una subida directa del navegador a Cloudinary; el secreto nunca sale del servidor."""
    if not (settings.cloudinary_cloud_name and settings.cloudinary_api_key and settings.cloudinary_api_secret):
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Faltan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY o CLOUDINARY_API_SECRET en la configuración",
        )
    timestamp = int(time.time())
    folder = settings.cloudinary_folder
    # El navegador debe enviar exactamente estos parámetros (además de file y api_key) o Cloudinary rechaza la firma.
    signature = sign_params({"folder": folder, "timestamp": timestamp}, settings.cloudinary_api_secret)
    return UploadSignature(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        timestamp=timestamp,
        folder=folder,
        signature=signature,
    )
