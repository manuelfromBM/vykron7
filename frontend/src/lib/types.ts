// Tipos que devuelve la API (backend/app/schemas.py). Mantener sincronizados.

export const PRODUCT_CATEGORIES = ["pantalones", "chaquetas", "gorras", "camisetas"] as const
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

export type ProductInput = Omit<Product, "id">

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
}

export type Testimonial = {
  id: number
  name: string
  text: string
  avatar: string
  position: number
}

export type TestimonialInput = Omit<Testimonial, "id" | "position"> & { position: number | null }

export type Faq = {
  id: number
  question: string
  answer: string
  position: number
}

export type FaqInput = Omit<Faq, "id" | "position"> & { position: number | null }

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

export type MetricsTotals = {
  revenue: number
  orders: number
  units: number
  whatsappClicks: number
  averageOrderValue: number
}

export type Metrics = {
  days: number
  since: string
  totals: MetricsTotals
  previousTotals: MetricsTotals
  daily: { date: string; revenue: number; units: number; clicks: number }[]
  topProducts: { productId: string | null; name: string; units: number; revenue: number }[]
  topClicked: { productId: string; name: string; clicks: number; units: number }[]
  byCategory: { category: string; label: string; units: number; revenue: number }[]
  /** Cargas del home; los meses son calendario, independientes del periodo elegido. */
  visits?: { total: number; thisMonth: number; previousMonth: number }
}
