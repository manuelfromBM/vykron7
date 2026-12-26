// Tipos que devuelve la API (backend/app/schemas.py). Mantener sincronizados.

export const PRODUCT_CATEGORIES = ["pantalones", "chaquetas", "gorras", "camisetas", "bermudas", "zapatillas"] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export const PRODUCT_TAGS = ["Nuevo", "Últimas unidades", "Oferta"] as const
export type ProductTag = (typeof PRODUCT_TAGS)[number]

export type StockItem = {
  size: string
  color: string
  quantity: number
}

export type Product = {
  id: string
  name: string
  category: ProductCategory
  price: number
  compareAtPrice: number | null
  tags: ProductTag[]
  sizes: string[]
  colors: string[]
  images: string[]
  description: string
  materials: string
  /** Una entrada por cada talla × color. */
  stock: StockItem[]
}

/** Producto como lo ve el admin (/admin/products): incluye costo, lote y estado, que no salen en la tienda. */
export type AdminProduct = Product & {
  costPrice: number | null
  /** Lote o compra en que entró el producto. "" = sin lote. */
  batch: string
  /** false = oculto en la tienda (ej. todavía sin foto). */
  active: boolean
}

export type ProductInput = Omit<AdminProduct, "id">

export type SiteSettings = {
  brandName: string
  tagline: string
  description: string
  whatsappNumber: string
  instagramUrl: string
  facebookUrl: string
  tiktokUrl: string
  email: string
  attentionHours: string
  location: string
  welcomeDiscount: string
  /** Si es false, el catálogo público oculta los productos sin stock. */
  showSoldOut: boolean
  /** Si es false, el home oculta la sección del newsletter. */
  showNewsletter: boolean
  /** Links de posts/reels de Instagram y videos de TikTok que se incrustan en la sección de redes. */
  socialPosts: string[]
}

export type Testimonial = {
  id: number
  name: string
  text: string
  avatar: string
  position: number
}

export type TestimonialInput = Omit<Testimonial, "id" | "position"> & { position: number | null }

export type CustomerPhoto = {
  id: number
  /** URL de Cloudinary. */
  image: string
  /** Nombre o @ del cliente. "" = no se muestra. */
  name: string
  /** Qué prenda lleva. "" = no se muestra. */
  caption: string
  position: number
}

export type CustomerPhotoUpdate = Pick<CustomerPhoto, "name" | "caption"> & { position: number | null }

export type Faq = {
  id: number
  question: string
  answer: string
  position: number
}

export type FaqInput = Omit<Faq, "id" | "position"> & { position: number | null }

/** Proveedor de prendas (solo admin). Los campos vacíos son "". */
export type Supplier = {
  id: number
  name: string
  contactName: string
  phone: string
  email: string
  website: string
  address: string
  notes: string
  createdAt: string
}

export type SupplierInput = Omit<Supplier, "id" | "createdAt">

export type NewsletterSubscriber = {
  id: number
  email: string
  createdAt: string
}

export type TokenResponse = {
  accessToken: string
  expiresAt: string
}

/** Firma de FastAPI para subir un archivo directo del navegador a Cloudinary. */
export type UploadSignature = {
  cloudName: string
  apiKey: string
  timestamp: number
  folder: string
  signature: string
}

export type Order = {
  id: number
  productId: string | null
  productName: string
  category: string
  size: string
  color: string
  quantity: number
  unitPrice: number
  /** Precio del producto al vender; null en ventas antiguas (se asume sin descuento). */
  listPrice: number | null
  /** Motivo de vender bajo el precio de lista. */
  discountReason: string
  /** Costo unitario al vender; null si el producto no tenía costo cargado. */
  unitCost: number | null
  customerName: string
  note: string
  soldAt: string
}

export type OrderInput = {
  productId: string
  size: string
  color: string
  quantity: number
  unitPrice: number | null
  discountReason: string
  customerName: string
  note: string
  soldOn: string | null
}

export type ReservationStatus = "activa" | "vendida" | "cancelada"

export type ReservationItem = {
  productId: string | null
  productName: string
  category: string
  image: string
  size: string
  color: string
  quantity: number
  unitPrice: number
}

/** Lo que ve el cliente en su link (sin teléfono ni nota interna). */
export type PublicReservation = {
  code: string
  customerName: string
  /** Día límite (YYYY-MM-DD) o null si no vence. */
  expiresOn: string | null
  status: ReservationStatus
  /** Activa con la fecha límite ya pasada. */
  expired: boolean
  createdAt: string
  items: ReservationItem[]
  totalUnits: number
  total: number
}

export type Reservation = PublicReservation & {
  id: number
  customerPhone: string
  note: string
  closedAt: string | null
}

export type ReservationItemInput = {
  productId: string
  size: string
  color: string
  quantity: number
  unitPrice: number | null
}

export type ReservationInput = {
  customerName: string
  customerPhone: string
  note: string
  expiresOn: string | null
  items: ReservationItemInput[]
}

export type ReservationUpdate = Omit<ReservationInput, "items">

/** Unidades de un producto de la reserva vendidas a un mismo precio (POST /reservations/{id}/complete). */
export type ReservationSaleLine = {
  /** Posición del producto en reservation.items. */
  itemIndex: number
  quantity: number
  unitPrice: number
  /** Obligatorio si unitPrice queda bajo el precio de la reserva. */
  discountReason: string
}

export type MetricsTotals = {
  revenue: number
  orders: number
  units: number
  whatsappClicks: number
  averageOrderValue: number
  /** Plata dejada de ganar por vender bajo el precio de lista. */
  discounts: number
  /** Costo y ganancia solo de las ventas con costo conocido. */
  cost: number
  profit: number
  ordersWithoutCost: number
}

/** cost y profit cuentan solo las ventas con costo conocido. */
export type ProductSales = {
  productId: string | null
  name: string
  units: number
  revenue: number
  cost: number
  profit: number
}

export type BatchMonth = {
  /** "2026-12" */
  month: string
  units: number
  revenue: number
  cost: number
  profit: number
}

export type BatchProduct = {
  /** null = producto eliminado. */
  productId: string | null
  name: string
  price: number
  costPrice: number | null
  stock: number
  unitsSold: number
  revenue: number
  soldCost: number
}

export type BatchReport = {
  /** "" = productos sin lote. */
  name: string
  products: BatchProduct[]
  months: BatchMonth[]
  totalCost: number
  unitsSold: number
  stock: number
  revenue: number
  profit: number
  productsWithoutCost: number
}

export type Metrics = {
  days: number
  since: string
  totals: MetricsTotals
  previousTotals: MetricsTotals
  /** profit: solo ventas con costo conocido; puede ser negativa. */
  daily: { date: string; revenue: number; units: number; clicks: number; profit: number }[]
  topProducts: ProductSales[]
  /** Productos con costo conocido, ordenados por ganancia. */
  topProfit: ProductSales[]
  topClicked: { productId: string; name: string; clicks: number; units: number }[]
  byCategory: { category: string; label: string; units: number; revenue: number; cost: number; profit: number }[]
  /** Cargas del home; los meses son calendario, independientes del periodo elegido. */
  visits?: { total: number; thisMonth: number; previousMonth: number }
}
