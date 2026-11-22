"""Genera ADMIN_PASSWORD_HASH y JWT_SECRET para el archivo .env."""

import secrets
from getpass import getpass

from app.security import hash_password


def main() -> None:
    password = getpass("Nueva contraseña de administrador: ")
    if len(password) < 10:
        raise SystemExit("La contraseña debe tener al menos 10 caracteres.")
    if getpass("Repite la contraseña: ") != password:
        raise SystemExit("Las contraseñas no coinciden.")
    print("\nAgrega estas líneas a backend/.env:\n")
    print(f"ADMIN_PASSWORD_HASH={hash_password(password)}")
    print(f"JWT_SECRET={secrets.token_urlsafe(48)}")


if __name__ == "__main__":
    main()
