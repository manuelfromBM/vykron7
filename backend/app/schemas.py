from datetime import date, datetime
import re
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, HttpUrl
from pydantic.alias_generators import to_camel

# Mismos valores que ProductCategory / ProductTag en frontend/src/lib/types.ts
ProductCategory = Literal["pantalones", "chaquetas", "gorras", "camisetas", "bermudas", "zapatillas"]
ProductTag = Literal["Nuevo", "Últimas unidades", "Oferta"]

CATEGORY_LABELS: dict[ProductCategory, str] = {
    "pantalones": "Pantalones",
    "chaquetas": "Chaquetas",
    "gorras": "Gorras",
    "camisetas": "Camisetas",
    "bermudas": "Bermudas",
    "zapatillas": "Zapatillas",
}


class CamelModel(BaseModel):
    """Serializa en camelCase para calzar con los tipos del frontend."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


# --- Productos ---------------------------------------------------------------


class StockItem(CamelModel):
    size: str = Field(max_length=50)
    color: str = Field(max_length=50)
    quantity: int = Field(ge=0)


class ProductBase(CamelModel):
    name: str = Field(min_length=1, max_length=200)
    category: ProductCategory
    price: int = Field(ge=0)
    compare_at_price: int | None = Field(default=None, ge=0)
    tags: list[ProductTag] = []
    sizes: list[str] = Field(min_length=1)
    colors: list[str] = Field(min_length=1)
    # Puede ir vacía (producto aún sin foto); conviene dejarlo inactivo hasta subirla.
    images: list[str] = []
    description: str
    materials: str
    # Unidades por talla × color. Las combinaciones que falten quedan en 0.
    stock: list[StockItem] = []


class ProductCreate(ProductBase):
    id: str = Field(min_length=1, max_length=100, pattern=r"^[a-z0-9-]+$")
    # Solo admin: no está en ProductBase para que nunca salga en la API pública.
    cost_price: int | None = Field(default=None, ge=0)
    batch: str = Field(default="", max_length=100)
    active: bool = True


class ProductUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    category: ProductCategory | None = None
    price: int | None = Field(default=None, ge=0)
    compare_at_price: int | None = Field(default=None, ge=0)
    tags: list[ProductTag] | None = None
    sizes: list[str] | None = Field(default=None, min_length=1)
    colors: list[str] | None = Field(default=None, min_length=1)
    images: list[str] | None = None
    description: str | None = None
    materials: str | None = None
    cost_price: int | None = Field(default=None, ge=0)
    batch: str = Field(default="", max_length=100)
    active: bool = True
    # Solo cambia las combinaciones incluidas; las demás conservan su cantidad.
    stock: list[StockItem] | None = None


class ProductRead(ProductBase):
    """Producto público: sin precio de costo, lote ni estado (la tienda solo recibe los activos)."""

    id: str


class AdminProductRead(ProductRead):
    cost_price: int | None
    batch: str
    active: bool


class Category(CamelModel):
    id: ProductCategory
    label: str
    product_count: int


# --- Newsletter --------------------------------------------------------------


class NewsletterSubscribe(CamelModel):
    email: EmailStr


class NewsletterSubscriberRead(CamelModel):
    id: int
    email: EmailStr
    created_at: datetime


class OkResponse(CamelModel):
    ok: bool = True


# --- Auth --------------------------------------------------------------------


class LoginRequest(CamelModel):
    password: str = Field(min_length=1, max_length=200)


class TokenResponse(CamelModel):
    access_token: str
    expires_at: datetime


# --- Subida de imágenes ------------------------------------------------------


class UploadSignature(CamelModel):
    cloud_name: str
    api_key: str
    timestamp: int
    folder: str
    signature: str


# --- Configuración del sitio -------------------------------------------------


_INSTAGRAM_POST = re.compile(r"^https?://(?:www\.)?instagram\.com/(?:[\w.]+/)?(p|reels?|tv)/([\w-]+)", re.IGNORECASE)
_TIKTOK_VIDEO = re.compile(r"^https?://(?:www\.|m\.)?tiktok\.com/(@[\w.-]+)/(?:video|photo)/(\d+)", re.IGNORECASE)
MAX_SOCIAL_POSTS = 12


def _normalize_social_post(url: str) -> str:
    """Acepta un post/reel de Instagram o un video de TikTok y lo deja en forma canónica (sin ?parámetros)."""
    url = url.strip()
    if match := _INSTAGRAM_POST.match(url):
        kind = "reel" if match.group(1).lower().startswith("reel") else match.group(1).lower()
        return f"https://www.instagram.com/{kind}/{match.group(2)}/"
    if match := _TIKTOK_VIDEO.match(url):
        return f"https://www.tiktok.com/{match.group(1)}/video/{match.group(2)}"
    raise ValueError(
        "Usa el link de una publicación de Instagram (instagram.com/p/… o /reel/…) "
        "o de un video de TikTok (tiktok.com/@usuario/video/…)."
    )


SocialPostUrl = Annotated[str, AfterValidator(_normalize_social_post)]


class SiteSettingsData(CamelModel):
    brand_name: str = Field(min_length=1, max_length=100)
    tagline: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    whatsapp_number: str = Field(pattern=r"^\d{8,15}$")
    instagram_url: HttpUrl
    facebook_url: HttpUrl
    tiktok_url: HttpUrl
    email: EmailStr
    attention_hours: str = Field(max_length=200)
    location: str = Field(max_length=200)
    welcome_discount: str = Field(max_length=100)
    show_sold_out: bool = True
    show_newsletter: bool = True
    social_posts: list[SocialPostUrl] = Field(default_factory=list, max_length=MAX_SOCIAL_POSTS)


# --- Testimonios -------------------------------------------------------------


class TestimonialCreate(CamelModel):
    name: str = Field(min_length=1, max_length=100)
    text: str = Field(min_length=1)
    avatar: str = Field(min_length=1, max_length=500)
    # None = al final de la lista.
    position: int | None = None


class TestimonialUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    text: str | None = Field(default=None, min_length=1)
    avatar: str | None = Field(default=None, min_length=1, max_length=500)
    position: int | None = None


class TestimonialRead(TestimonialCreate):
    id: int
    position: int


# --- Pasarela de clientes ----------------------------------------------------


class CustomerPhotoCreate(CamelModel):
    image: str = Field(min_length=1, max_length=500)
    name: str = Field(default="", max_length=100)
    caption: str = Field(default="", max_length=200)
    # None = al final de la lista.
    position: int | None = None


class CustomerPhotoUpdate(CamelModel):
    image: str | None = Field(default=None, min_length=1, max_length=500)
    name: str | None = Field(default=None, max_length=100)
    caption: str | None = Field(default=None, max_length=200)
    position: int | None = None


class CustomerPhotoRead(CustomerPhotoCreate):
    id: int
    position: int


# --- Preguntas frecuentes ----------------------------------------------------


class FaqCreate(CamelModel):
    question: str = Field(min_length=1, max_length=300)
    answer: str = Field(min_length=1)
    # None = al final de la lista.
    position: int | None = None


class FaqUpdate(CamelModel):
    question: str | None = Field(default=None, min_length=1, max_length=300)
    answer: str | None = Field(default=None, min_length=1)
    position: int | None = None


class FaqRead(FaqCreate):
    id: int
    position: int


# --- Proveedores -------------------------------------------------------------


class SupplierCreate(CamelModel):
    name: str = Field(min_length=1, max_length=200)
    contact_name: str = Field(default="", max_length=200)
    phone: str = Field(default="", max_length=50)
    email: str = Field(default="", max_length=320)
    website: str = Field(default="", max_length=500)
    address: str = Field(default="", max_length=300)
    notes: str = ""


class SupplierUpdate(CamelModel):
    name: str = Field(default="", min_length=1, max_length=200)
    contact_name: str = Field(default="", max_length=200)
    phone: str = Field(default="", max_length=50)
    email: str = Field(default="", max_length=320)
    website: str = Field(default="", max_length=500)
    address: str = Field(default="", max_length=300)
    notes: str = ""


class SupplierRead(SupplierCreate):
    id: int
    created_at: datetime


# --- Pedidos -----------------------------------------------------------------


class OrderCreate(CamelModel):
    product_id: str = Field(min_length=1, max_length=100)
    size: str = Field(default="", max_length=50)
    color: str = Field(default="", max_length=50)
    quantity: int = Field(default=1, ge=1, le=1000)
    # None = precio actual del producto.
    unit_price: int | None = Field(default=None, ge=0)
    # Obligatorio si unit_price queda bajo el precio del producto.
    discount_reason: str = Field(default="", max_length=500)
    customer_name: str = Field(default="", max_length=100)
    note: str = ""
    # Día de la venta en la zona de la tienda. None u hoy = ahora mismo.
    sold_on: date | None = None


class OrderRead(CamelModel):
    id: int
    product_id: str | None
    product_name: str
    category: str
    size: str
    color: str
    quantity: int
    unit_price: int
    list_price: int | None
    discount_reason: str
    unit_cost: int | None
    customer_name: str
    note: str
    sold_at: datetime


# --- Reservas ----------------------------------------------------------------

ReservationStatus = Literal["activa", "vendida", "cancelada"]


class ReservationItemCreate(CamelModel):
    product_id: str = Field(min_length=1, max_length=100)
    size: str = Field(min_length=1, max_length=50)
    color: str = Field(min_length=1, max_length=50)
    quantity: int = Field(default=1, ge=1, le=1000)
    # None = precio actual del producto.
    unit_price: int | None = Field(default=None, ge=0)


class ReservationCreate(CamelModel):
    customer_name: str = Field(min_length=1, max_length=100)
    customer_phone: str = Field(default="", max_length=20)
    note: str = ""
    expires_on: date | None = None
    items: list[ReservationItemCreate] = Field(min_length=1, max_length=50)


class ReservationUpdate(CamelModel):
    """Solo los datos del cliente; los productos no se editan para no descuadrar el stock."""

    customer_name: str | None = Field(default=None, min_length=1, max_length=100)
    customer_phone: str | None = Field(default=None, max_length=20)
    note: str | None = None
    expires_on: date | None = None


class ReservationSaleLine(CamelModel):
    """Unidades de un producto de la reserva vendidas a un mismo precio."""

    # Posición del producto en reservation.items (0 = el primero).
    item_index: int = Field(ge=0)
    quantity: int = Field(ge=1, le=1000)
    unit_price: int = Field(ge=0)
    # Obligatorio si unit_price queda bajo el precio de la reserva.
    discount_reason: str = Field(default="", max_length=500)


class ReservationComplete(CamelModel):
    """Vacío = todo al precio de la reserva. Si un producto aparece, sus líneas deben sumar sus unidades."""

    lines: list[ReservationSaleLine] = Field(default=[], max_length=500)


class ReservationItemRead(CamelModel):
    product_id: str | None
    product_name: str
    category: str
    image: str
    size: str
    color: str
    quantity: int
    unit_price: int


class PublicReservation(CamelModel):
    """Lo que ve el cliente en su link: sin teléfono ni nota interna."""

    code: str
    customer_name: str
    expires_on: date | None
    status: ReservationStatus
    # Activa con fecha límite ya pasada. No libera stock sola: el admin decide si cancelar.
    expired: bool
    created_at: datetime
    items: list[ReservationItemRead]
    total_units: int
    total: int


class ReservationRead(PublicReservation):
    id: int
    customer_phone: str
    note: str
    closed_at: datetime | None


# --- Eventos y métricas ------------------------------------------------------


class WhatsAppClickCreate(CamelModel):
    # None = botón flotante general, sin producto.
    product_id: str | None = Field(default=None, max_length=100)


class MetricsTotals(CamelModel):
    revenue: int
    orders: int
    units: int
    whatsapp_clicks: int
    average_order_value: int
    # Plata dejada de ganar por vender bajo el precio de lista.
    discounts: int
    # Costo y ganancia solo de las ventas con costo conocido; profit = ingresos de esas ventas - cost.
    cost: int
    profit: int
    orders_without_cost: int


class DailyPoint(CamelModel):
    date: date
    revenue: int
    units: int
    clicks: int
    # Ganancia de las ventas del día con costo conocido. Puede ser negativa (venta bajo costo).
    profit: int = 0


class ProductSales(CamelModel):
    product_id: str | None
    name: str
    units: int
    revenue: int
    # Igual que en MetricsTotals: solo ventas con costo conocido.
    cost: int = 0
    profit: int = 0


class ProductClicks(CamelModel):
    product_id: str
    name: str
    clicks: int
    units: int


class CategorySales(CamelModel):
    category: str
    label: str
    units: int
    revenue: int
    cost: int = 0
    profit: int = 0


class VisitStats(CamelModel):
    """Cargas del home. Los meses son calendario en la zona horaria de la tienda."""

    total: int
    this_month: int
    previous_month: int


class BatchMonth(CamelModel):
    """Ventas de un lote en un mes calendario (zona de la tienda)."""

    month: str  # "2026-12"
    units: int
    revenue: int
    # Solo ventas con costo conocido, igual que en MetricsTotals.
    cost: int
    profit: int


class BatchProduct(CamelModel):
    product_id: str | None  # None = producto eliminado (sus ventas siguen contando)
    name: str
    price: int  # precio de lista actual; 0 si el producto fue eliminado
    cost_price: int | None
    stock: int  # unidades que quedan
    units_sold: int
    revenue: int
    # Costo de lo vendido, con el costo guardado en cada venta.
    sold_cost: int


class BatchReport(CamelModel):
    name: str  # "" = productos sin lote
    products: list[BatchProduct]
    months: list[BatchMonth]
    # Costo de todo el lote: lo vendido (costo de cada venta) + lo que queda (costo actual del producto).
    total_cost: int
    units_sold: int
    stock: int
    revenue: int
    # Ganancia real de las ventas con costo conocido.
    profit: int
    # Productos sin precio de costo: su costo no entra en total_cost.
    products_without_cost: int


class Metrics(CamelModel):
    days: int
    since: date
    totals: MetricsTotals
    previous_totals: MetricsTotals
    daily: list[DailyPoint]
    top_products: list[ProductSales]
    # Productos con costo conocido, ordenados por ganancia.
    top_profit: list[ProductSales]
    top_clicked: list[ProductClicks]
    by_category: list[CategorySales]
    visits: VisitStats
