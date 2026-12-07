from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./vykron7.db"
    cors_origins: list[str] = ["http://localhost:3000"]
    # Hash generado con `uv run python -m app.hash_password`. Vacío = login deshabilitado.
    admin_password_hash: str = ""
    # Clave para firmar los tokens de sesión. Usa un valor largo y aleatorio.
    jwt_secret: str = ""
    token_ttl_minutes: int = 60 * 8
    # Zona horaria de la tienda: define qué es "hoy" y cómo se agrupan las métricas por día.
    timezone: str = "America/Santiago"
    # Credenciales de Cloudinary (Dashboard > API Keys). Vacías = subida de imágenes deshabilitada.
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""
    cloudinary_folder: str = "vykron7/productos"


settings = Settings()
