from datetime import date, datetime

from sqlalchemy import JSON, Boolean, Date, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.timeutils import utc_now


class Product(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(100), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    category: Mapped[str] = mapped_column(String(50), index=True)
    price: Mapped[int] = mapped_column(Integer, index=True)
    compare_at_price: Mapped[int | None] = mapped_column(Integer)
    # Lo que costó la prenda. Solo lo ve el admin; None = no se ha cargado.
    cost_price: Mapped[int | None] = mapped_column(Integer)
    # Lote o compra en que entró la prenda (ej. "Lote 3 - marzo 2026"). Solo admin; "" = sin lote.
    batch: Mapped[str] = mapped_column(String(100), default="")
    # False = oculto en la tienda (ej. todavía sin foto). El admin lo sigue viendo y puede venderlo.
    active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    tags: Mapped[list[str]] = mapped_column(JSON, default=list)
    sizes: Mapped[list[str]] = mapped_column(JSON, default=list)
    colors: Mapped[list[str]] = mapped_column(JSON, default=list)
    images: Mapped[list[str]] = mapped_column(JSON, default=list)
    description: Mapped[str] = mapped_column(Text)
    materials: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)
    # Una fila por cada combinación de talla y color; se mantiene en sync con sizes y colors.
    stock: Mapped[list["ProductStock"]] = relationship(
        cascade="all, delete-orphan", lazy="selectin", order_by="ProductStock.id"
    )


class ProductStock(Base):
    """Unidades disponibles de una variante (talla + color) de un producto."""

    __tablename__ = "product_stock"
    __table_args__ = (UniqueConstraint("product_id", "size", "color"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), index=True)
    size: Mapped[str] = mapped_column(String(50))
    color: Mapped[str] = mapped_column(String(50))
    quantity: Mapped[int] = mapped_column(Integer, default=0)
    # Las ventas anteriores a la fila no descontaron de ella; al borrarlas no se repone stock.
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class NewsletterSubscriber(Base):
    __tablename__ = "newsletter_subscribers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class SiteSettings(Base):
    """Fila única (id=1) con los datos editables de la marca."""

    __tablename__ = "site_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    brand_name: Mapped[str] = mapped_column(String(100))
    tagline: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    whatsapp_number: Mapped[str] = mapped_column(String(20))
    instagram_url: Mapped[str] = mapped_column(String(300))
    facebook_url: Mapped[str] = mapped_column(String(300))
    tiktok_url: Mapped[str] = mapped_column(String(300))
    email: Mapped[str] = mapped_column(String(320))
    attention_hours: Mapped[str] = mapped_column(String(200))
    location: Mapped[str] = mapped_column(String(200))
    welcome_discount: Mapped[str] = mapped_column(String(100))
    # Si es False, el catálogo público oculta los productos sin stock en ninguna variante.
    show_sold_out: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    # Si es False, el home oculta la sección para suscribirse al newsletter.
    show_newsletter: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    # Links de publicaciones de Instagram / TikTok que se incrustan en la sección de redes.
    social_posts: Mapped[list[str]] = mapped_column(JSON, default=list)


class Supplier(Base):
    """Proveedor de prendas. Solo lo ve el admin."""

    __tablename__ = "suppliers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200))
    contact_name: Mapped[str] = mapped_column(String(200), default="")
    phone: Mapped[str] = mapped_column(String(50), default="")
    email: Mapped[str] = mapped_column(String(320), default="")
    # Página web, Instagram o cualquier link del proveedor.
    website: Mapped[str] = mapped_column(String(500), default="")
    address: Mapped[str] = mapped_column(String(300), default="")
    # Texto libre: qué vende, precios, condiciones, tiempos de entrega, etc.
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class Testimonial(Base):
    __tablename__ = "testimonials"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100))
    text: Mapped[str] = mapped_column(Text)
    avatar: Mapped[str] = mapped_column(String(500))
    position: Mapped[int] = mapped_column(Integer, default=0, index=True)


class CustomerPhoto(Base):
    """Foto de un cliente con la ropa puesta, para la sección "Pasarela de clientes" del home."""

    __tablename__ = "customer_photos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    image: Mapped[str] = mapped_column(String(500))
    # Opcionales: nombre o @ del cliente y qué prenda lleva. "" = no se muestra.
    name: Mapped[str] = mapped_column(String(100), default="")
    caption: Mapped[str] = mapped_column(String(200), default="")
    position: Mapped[int] = mapped_column(Integer, default=0, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class Faq(Base):
    __tablename__ = "faqs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question: Mapped[str] = mapped_column(String(300))
    answer: Mapped[str] = mapped_column(Text)
    position: Mapped[int] = mapped_column(Integer, default=0, index=True)


class Order(Base):
    """Venta cerrada por WhatsApp y registrada a mano desde el admin."""

    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    # SET NULL: si se borra el producto, la venta sigue contando en las métricas.
    product_id: Mapped[str | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), index=True)
    # Copia del nombre y la categoría al momento de la venta, por si el producto cambia o se elimina.
    product_name: Mapped[str] = mapped_column(String(200))
    category: Mapped[str] = mapped_column(String(50))
    size: Mapped[str] = mapped_column(String(50), default="")
    color: Mapped[str] = mapped_column(String(50), default="")
    quantity: Mapped[int] = mapped_column(Integer)
    unit_price: Mapped[int] = mapped_column(Integer)
    # Precio del producto al momento de la venta. Si unit_price es menor, la diferencia es descuento.
    # None en ventas anteriores a este campo: se asume que se vendieron a precio de lista.
    list_price: Mapped[int | None] = mapped_column(Integer)
    # Glosa de por qué se vendió bajo el precio de lista (ej. "a precio costo por falla en costura").
    discount_reason: Mapped[str] = mapped_column(Text, default="")
    # Costo unitario copiado del producto al vender. None = costo desconocido (no entra en la ganancia).
    unit_cost: Mapped[int | None] = mapped_column(Integer)
    customer_name: Mapped[str] = mapped_column(String(100), default="")
    note: Mapped[str] = mapped_column(Text, default="")
    sold_at: Mapped[datetime] = mapped_column(DateTime, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class WhatsAppClick(Base):
    """Clic en un botón de WhatsApp del sitio. product_id nulo = botón flotante general."""

    __tablename__ = "whatsapp_clicks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now, index=True)


class HomeVisit(Base):
    """Una carga de la página principal (home). Cada carga suma 1, sin distinguir visitantes."""

    __tablename__ = "home_visits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now, index=True)


class Reservation(Base):
    """Productos apartados para un cliente. Se crea en el admin y el cliente la ve por su link."""

    __tablename__ = "reservations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    # Código aleatorio del link público; difícil de adivinar para que nadie vea reservas ajenas.
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    customer_name: Mapped[str] = mapped_column(String(100))
    customer_phone: Mapped[str] = mapped_column(String(20), default="")
    note: Mapped[str] = mapped_column(Text, default="")
    # Día límite en la zona de la tienda. None = sin vencimiento.
    expires_on: Mapped[date | None] = mapped_column(Date)
    # "activa" (aparta stock), "vendida" (pasó a pedidos) o "cancelada" (stock devuelto).
    status: Mapped[str] = mapped_column(String(20), default="activa", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now, index=True)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime)
    items: Mapped[list["ReservationItem"]] = relationship(
        cascade="all, delete-orphan", lazy="selectin", order_by="ReservationItem.id"
    )


class ReservationItem(Base):
    __tablename__ = "reservation_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    reservation_id: Mapped[int] = mapped_column(ForeignKey("reservations.id", ondelete="CASCADE"), index=True)
    product_id: Mapped[str | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), index=True)
    # Copia del producto al reservar, para que la reserva no cambie si el producto se edita o elimina.
    product_name: Mapped[str] = mapped_column(String(200))
    category: Mapped[str] = mapped_column(String(50))
    image: Mapped[str] = mapped_column(String(500), default="")
    size: Mapped[str] = mapped_column(String(50))
    color: Mapped[str] = mapped_column(String(50))
    quantity: Mapped[int] = mapped_column(Integer)
    unit_price: Mapped[int] = mapped_column(Integer)
