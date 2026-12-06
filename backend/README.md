# Vykron7 API (FastAPI + PostgreSQL)

Backend de la tienda. Guarda en PostgreSQL (Neon):

- **Productos** del catálogo
- **Datos del sitio** (nombre, eslogan, WhatsApp, redes, etc.)
- **Testimonios** y **preguntas frecuentes**
- **Suscriptores** del newsletter

Al arrancar crea las tablas y carga el contenido inicial (`app/seed_products.json` y
`app/seed_content.json`) en las tablas que estén vacías.

## Puesta en marcha

```bash
cd backend
uv sync
cp .env.example .env                 # pon tu DATABASE_URL de PostgreSQL
uv run python -m app.hash_password   # pide la contraseña del admin y muestra ADMIN_PASSWORD_HASH y JWT_SECRET
# pega esas dos líneas en .env
uv run fastapi dev app/main.py        # http://localhost:8000 · docs en /docs
```

## Calidad

```bash
uv run pytest    # tests (usan SQLite en memoria, no tocan la base real)
uv run mypy      # tipado estricto (mypy --strict + plugin de pydantic)
```

## Autenticación

Hay un único usuario administrador con contraseña. `POST /api/auth/login` con `{ "password": "..." }`
devuelve un JWT (`accessToken`, válido `TOKEN_TTL_MINUTES`). Las rutas **admin** requieren
`Authorization: Bearer <token>`. La contraseña se guarda como hash scrypt, nunca en texto plano.

El panel de Next.js (`frontend/src/app/admin`) guarda el token en una cookie httpOnly y nunca lo
expone al navegador.

## Endpoints

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Estado del servicio |
| POST | `/api/auth/login` | — | Devuelve el token |
| GET | `/api/auth/me` | admin | Valida el token |
| GET | `/api/site` | — | Datos del sitio |
| PUT | `/api/site` | admin | Reemplaza los datos del sitio |
| GET | `/api/categories` | — | Categorías con cantidad de productos |
| GET | `/api/products` | — | Lista. Filtros: `category`, `size`, `minPrice`, `maxPrice`, `tag`, `q` |
| GET | `/api/products/{id}` | — | Detalle |
| POST / PATCH / DELETE | `/api/products[/{id}]` | admin | Crear, editar, eliminar |
| GET | `/api/testimonials` | — | Lista ordenada por `position` |
| POST / PATCH / DELETE | `/api/testimonials[/{id}]` | admin | Crear, editar, eliminar |
| GET | `/api/faqs` | — | Lista ordenada por `position` |
| POST / PATCH / DELETE | `/api/faqs[/{id}]` | admin | Crear, editar, eliminar |
| POST | `/api/newsletter/subscribe` | — | `{ "email": "..." }` (201 nuevo, 200 si ya existía) |
| GET | `/api/newsletter/subscribers` | admin | Lista suscriptores |
| DELETE | `/api/newsletter/subscribers/{id}` | admin | Elimina un suscriptor |

### Stock

Cada producto trae `stock: [{ size, color, quantity }]`, con una entrada por cada talla × color
(tabla `product_stock`). Se mantiene sola: al cambiar `sizes` o `colors` se crean las variantes
nuevas en 0 y se borran las que sobran. En `PATCH` basta mandar las variantes que cambian.

Registrar un pedido con talla y color descuenta esas unidades (409 si no alcanzan) y borrarlo las
repone. Los pedidos sin talla ni color no tocan el stock.

Las respuestas usan camelCase (`compareAtPrice`) para calzar con `frontend/src/lib/types.ts`.

## Configuración (`.env`)

| Variable | Default |
| --- | --- |
| `DATABASE_URL` | `sqlite:///./vykron7.db` (en producción, la URL `postgresql://...` de Neon) |
| `CORS_ORIGINS` | `["http://localhost:3000"]` |
| `ADMIN_PASSWORD_HASH` | vacío (login deshabilitado) |
| `JWT_SECRET` | vacío (login deshabilitado) |
| `TOKEN_TTL_MINUTES` | `480` |
