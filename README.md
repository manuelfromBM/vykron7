# Vykron7

Tienda de ropa urbana. Frontend y backend son proyectos independientes:

| Carpeta | Stack | Puerto |
| --- | --- | --- |
| [`frontend/`](frontend) | Next.js 16 + React 19 + Tailwind (pnpm) | 3000 |
| [`backend/`](backend) | FastAPI + SQLAlchemy + SQLite (uv) | 8000 |

El frontend lee todo el contenido de la API desde el servidor (`API_URL`). Para `pnpm build`
el backend tiene que estar corriendo, porque la portada se prerenderiza con esos datos.

```bash
# 1. Backend (ver backend/README.md para crear la contraseña del admin)
cd backend && uv sync && cp .env.example .env && uv run fastapi dev app/main.py

# 2. Frontend
cd frontend && pnpm install && cp .env.example .env.local && pnpm dev
```

## Panel de administración

`http://localhost:3000/admin`. Pide la contraseña configurada en el backend y permite editar:
datos del sitio, productos, testimonios y preguntas frecuentes, además de ver o quitar
suscriptores del newsletter. Los cambios se ven en la portada apenas se guardan.
