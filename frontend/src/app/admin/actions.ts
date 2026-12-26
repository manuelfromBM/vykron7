"use server"

import { refresh, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { adminFetch, LOGIN_PATH } from "@/lib/admin/api"
import { list, optionalInt, parseStockFieldName, slugify, text } from "@/lib/admin/form-data"
import type { FormState } from "@/lib/admin/form-state"
import { createSession, deleteSession } from "@/lib/admin/session"
import { ApiError, apiFetch } from "@/lib/api/client"
import { CACHE_TAGS } from "@/lib/api/public"
import {
  PRODUCT_CATEGORIES,
  PRODUCT_TAGS,
  type CustomerPhotoUpdate,
  type FaqInput,
  type OrderInput,
  type ProductCategory,
  type ProductInput,
  type ProductTag,
  type Reservation,
  type ReservationInput,
  type ReservationItemInput,
  type ReservationSaleLine,
  type ReservationUpdate,
  type SiteSettings,
  type StockItem,
  type SupplierInput,
  type TestimonialInput,
  type TokenResponse,
  type UploadSignature,
} from "@/lib/types"

function errorState(error: unknown): FormState {
  // Solo se capturan errores de la API: redirect() también lanza y debe propagarse.
  if (error instanceof ApiError) return { status: "error", message: error.message }
  throw error
}

// --- Sesión ------------------------------------------------------------------

/** Solo rutas internas del panel o del dashboard, para no abrir un redirect a otro sitio. */
function safeNextPath(value: string): string {
  return /^\/(admin|dashboard)(\/[\w\-/]*)?$/.test(value) && !value.startsWith(LOGIN_PATH) ? value : "/admin"
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = text(formData, "password")
  if (!password) return { status: "error", message: "Ingresa la contraseña." }

  try {
    const { accessToken, expiresAt } = await apiFetch<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    })
    await createSession(accessToken, new Date(expiresAt))
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { status: "error", message: "Contraseña incorrecta." }
    }
    return errorState(error)
  }
  redirect(safeNextPath(text(formData, "next")))
}

export async function logout(): Promise<void> {
  await deleteSession()
  redirect(LOGIN_PATH)
}

// --- Configuración del sitio -------------------------------------------------

export async function saveSiteSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  // Sin showSoldOut ni showNewsletter: el backend conserva los valores guardados
  // (se cambian desde Productos y Suscriptores).
  const payload: Omit<SiteSettings, "showSoldOut" | "showNewsletter"> = {
    brandName: text(formData, "brandName"),
    tagline: text(formData, "tagline"),
    description: text(formData, "description"),
    whatsappNumber: text(formData, "whatsappNumber").replace(/\D/g, ""),
    instagramUrl: text(formData, "instagramUrl"),
    facebookUrl: text(formData, "facebookUrl"),
    tiktokUrl: text(formData, "tiktokUrl"),
    email: text(formData, "email"),
    attentionHours: text(formData, "attentionHours"),
    location: text(formData, "location"),
    welcomeDiscount: text(formData, "welcomeDiscount"),
    // Un link por línea; el backend valida y normaliza cada uno.
    socialPosts: text(formData, "socialPosts")
      .split(/\s+/)
      .filter(Boolean),
  }
  try {
    await adminFetch<SiteSettings>("/site", { method: "PUT", body: JSON.stringify(payload) })
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.site)
  return { status: "success", message: "Datos del sitio guardados." }
}

// --- Productos ---------------------------------------------------------------

/** Muestra u oculta en el catálogo público los productos sin stock. */
export async function setShowSoldOut(showSoldOut: boolean): Promise<void> {
  const site = await adminFetch<SiteSettings>("/site")
  await adminFetch<SiteSettings>("/site", { method: "PUT", body: JSON.stringify({ ...site, showSoldOut }) })
  updateTag(CACHE_TAGS.site)
  refresh()
}

export async function setShowNewsletter(showNewsletter: boolean): Promise<void> {
  const site = await adminFetch<SiteSettings>("/site")
  await adminFetch<SiteSettings>("/site", { method: "PUT", body: JSON.stringify({ ...site, showNewsletter }) })
  updateTag(CACHE_TAGS.site)
  refresh()
}

function isCategory(value: string): value is ProductCategory {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value)
}

function isTag(value: string): value is ProductTag {
  return (PRODUCT_TAGS as readonly string[]).includes(value)
}

function parseProduct(formData: FormData): ProductInput | string {
  const category = text(formData, "category")
  if (!isCategory(category)) return "Elige una categoría válida."

  const price = optionalInt(formData, "price")
  if (price === null || Number.isNaN(price)) return "El precio debe ser un número entero."
  const compareAtPrice = optionalInt(formData, "compareAtPrice")
  if (Number.isNaN(compareAtPrice)) return "El precio anterior debe ser un número entero."
  const costPrice = optionalInt(formData, "costPrice")
  if (Number.isNaN(costPrice) || (costPrice !== null && costPrice < 0)) {
    return "El precio de costo debe ser un número entero."
  }

  const stock: StockItem[] = []
  for (const key of formData.keys()) {
    const variant = parseStockFieldName(key)
    if (!variant) continue
    const quantity = optionalInt(formData, key) ?? 0
    if (Number.isNaN(quantity) || quantity < 0) return "El stock debe ser un número entero de 0 o más."
    stock.push({ ...variant, quantity })
  }

  return {
    name: text(formData, "name"),
    category,
    price,
    compareAtPrice,
    costPrice,
    batch: text(formData, "batch"),
    active: formData.get("active") === "on",
    tags: formData.getAll("tags").filter((tag): tag is ProductTag => typeof tag === "string" && isTag(tag)),
    sizes: list(formData, "sizes"),
    colors: list(formData, "colors"),
    images: list(formData, "images"),
    description: text(formData, "description"),
    materials: text(formData, "materials"),
    stock,
  }
}

// --- Imágenes ----------------------------------------------------------------

export type UploadSignatureResult = { ok: true; signature: UploadSignature } | { ok: false; message: string }

/** Pide a la API una firma de Cloudinary; el navegador sube el archivo directo con ella. */
export async function getUploadSignature(): Promise<UploadSignatureResult> {
  try {
    const signature = await adminFetch<UploadSignature>("/uploads/signature", { method: "POST" })
    return { ok: true, signature }
  } catch (error) {
    // Igual que errorState(): solo errores de la API; redirect() debe propagarse.
    if (error instanceof ApiError) return { ok: false, message: error.message }
    throw error
  }
}

export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const product = parseProduct(formData)
  if (typeof product === "string") return { status: "error", message: product }

  const id = slugify(text(formData, "id") || product.name)
  try {
    await adminFetch("/products", { method: "POST", body: JSON.stringify({ ...product, id }) })
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.products)
  redirect(`/admin/productos?guardado=${encodeURIComponent(id)}&nuevo=1`)
}

export async function updateProduct(
  productId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const product = parseProduct(formData)
  if (typeof product === "string") return { status: "error", message: product }

  try {
    await adminFetch(`/products/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      body: JSON.stringify(product),
    })
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.products)
  redirect(`/admin/productos?guardado=${encodeURIComponent(productId)}`)
}

/** Activa o desactiva un producto desde la lista, sin abrir el formulario. */
export async function setProductActive(productId: string, active: boolean): Promise<void> {
  await adminFetch(`/products/${encodeURIComponent(productId)}`, { method: "PATCH", body: JSON.stringify({ active }) })
  updateTag(CACHE_TAGS.products)
  refresh()
}

export async function deleteProduct(productId: string): Promise<void> {
  await adminFetch(`/products/${encodeURIComponent(productId)}`, { method: "DELETE" })
  updateTag(CACHE_TAGS.products)
  redirect("/admin/productos")
}

// --- Testimonios -------------------------------------------------------------

function parseTestimonial(formData: FormData): TestimonialInput {
  return {
    name: text(formData, "name"),
    text: text(formData, "text"),
    avatar: text(formData, "avatar"),
    position: optionalInt(formData, "position"),
  }
}

export async function saveTestimonial(
  testimonialId: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const payload = parseTestimonial(formData)
  if (Number.isNaN(payload.position)) return { status: "error", message: "El orden debe ser un número." }
  try {
    await adminFetch(testimonialId === null ? "/testimonials" : `/testimonials/${testimonialId}`, {
      method: testimonialId === null ? "POST" : "PATCH",
      body: JSON.stringify(payload),
    })
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.testimonials)
  return { status: "success", message: testimonialId === null ? "Testimonio agregado." : "Testimonio guardado." }
}

export async function deleteTestimonial(testimonialId: number): Promise<void> {
  await adminFetch(`/testimonials/${testimonialId}`, { method: "DELETE" })
  updateTag(CACHE_TAGS.testimonials)
}

// --- Pasarela de clientes ----------------------------------------------------

/** Registra una o varias fotos ya subidas a Cloudinary, con el mismo cliente y prenda (opcionales). */
export async function createCustomerPhotos(_prev: FormState, formData: FormData): Promise<FormState> {
  const images = list(formData, "images")
  if (images.length === 0) return { status: "error", message: "Sube al menos una foto." }
  const name = text(formData, "name")
  const caption = text(formData, "caption")
  try {
    // En serie para que queden en el orden en que se eligieron.
    for (const image of images) {
      await adminFetch("/customer-photos", { method: "POST", body: JSON.stringify({ image, name, caption }) })
    }
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.customerPhotos)
  refresh()
  return { status: "success", message: images.length === 1 ? "Foto agregada." : `${images.length} fotos agregadas.` }
}

export async function saveCustomerPhoto(photoId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const payload: CustomerPhotoUpdate = {
    name: text(formData, "name"),
    caption: text(formData, "caption"),
    position: optionalInt(formData, "position"),
  }
  if (Number.isNaN(payload.position)) return { status: "error", message: "El orden debe ser un número." }
  try {
    await adminFetch(`/customer-photos/${photoId}`, {
      method: "PATCH",
      // Sin orden no se toca la posición actual (null no es válido para la API).
      body: JSON.stringify(payload.position === null ? { name: payload.name, caption: payload.caption } : payload),
    })
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.customerPhotos)
  refresh()
  return { status: "success", message: "Guardado." }
}

export async function deleteCustomerPhoto(photoId: number): Promise<void> {
  await adminFetch(`/customer-photos/${photoId}`, { method: "DELETE" })
  updateTag(CACHE_TAGS.customerPhotos)
  refresh()
}

// --- Preguntas frecuentes ----------------------------------------------------

function parseFaq(formData: FormData): FaqInput {
  return {
    question: text(formData, "question"),
    answer: text(formData, "answer"),
    position: optionalInt(formData, "position"),
  }
}

export async function saveFaq(faqId: number | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const payload = parseFaq(formData)
  if (Number.isNaN(payload.position)) return { status: "error", message: "El orden debe ser un número." }
  try {
    await adminFetch(faqId === null ? "/faqs" : `/faqs/${faqId}`, {
      method: faqId === null ? "POST" : "PATCH",
      body: JSON.stringify(payload),
    })
  } catch (error) {
    return errorState(error)
  }
  updateTag(CACHE_TAGS.faqs)
  return { status: "success", message: faqId === null ? "Pregunta agregada." : "Pregunta guardada." }
}

export async function deleteFaq(faqId: number): Promise<void> {
  await adminFetch(`/faqs/${faqId}`, { method: "DELETE" })
  updateTag(CACHE_TAGS.faqs)
}

// --- Proveedores -------------------------------------------------------------

function parseSupplier(formData: FormData): SupplierInput {
  return {
    name: text(formData, "name"),
    contactName: text(formData, "contactName"),
    phone: text(formData, "phone"),
    email: text(formData, "email"),
    website: text(formData, "website"),
    address: text(formData, "address"),
    notes: text(formData, "notes"),
  }
}

export async function saveSupplier(
  supplierId: number | null,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const payload = parseSupplier(formData)
  if (!payload.name) return { status: "error", message: "El nombre es obligatorio." }
  try {
    await adminFetch(supplierId === null ? "/suppliers" : `/suppliers/${supplierId}`, {
      method: supplierId === null ? "POST" : "PATCH",
      body: JSON.stringify(payload),
    })
  } catch (error) {
    return errorState(error)
  }
  // La lista no está cacheada; basta con volver a renderizar la ruta.
  refresh()
  return { status: "success", message: supplierId === null ? "Proveedor agregado." : "Proveedor guardado." }
}

export async function deleteSupplier(supplierId: number): Promise<void> {
  await adminFetch(`/suppliers/${supplierId}`, { method: "DELETE" })
  refresh()
}

// --- Newsletter --------------------------------------------------------------

export async function deleteSubscriber(subscriberId: number): Promise<void> {
  await adminFetch(`/newsletter/subscribers/${subscriberId}`, { method: "DELETE" })
  // La lista del admin no está cacheada; basta con volver a renderizar la ruta.
  refresh()
}

// --- Pedidos -----------------------------------------------------------------

export async function createOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const productId = text(formData, "productId")
  if (!productId) return { status: "error", message: "Elige un producto." }
  const quantity = optionalInt(formData, "quantity") ?? 1
  if (Number.isNaN(quantity) || quantity < 1) return { status: "error", message: "La cantidad debe ser 1 o más." }
  const unitPrice = optionalInt(formData, "unitPrice")
  if (Number.isNaN(unitPrice)) return { status: "error", message: "El precio debe ser un número entero." }

  const payload: OrderInput = {
    productId,
    size: text(formData, "size"),
    color: text(formData, "color"),
    quantity,
    unitPrice,
    discountReason: text(formData, "discountReason"),
    customerName: text(formData, "customerName"),
    note: text(formData, "note"),
    soldOn: text(formData, "soldOn") || null,
  }
  try {
    await adminFetch("/orders", { method: "POST", body: JSON.stringify(payload) })
  } catch (error) {
    return errorState(error)
  }
  // La venta descuenta stock: el catálogo debe reflejarlo (etiquetas y agotados).
  updateTag(CACHE_TAGS.products)
  refresh()
  return { status: "success", message: "Venta registrada." }
}

export async function deleteOrder(orderId: number): Promise<void> {
  await adminFetch(`/orders/${orderId}`, { method: "DELETE" })
  updateTag(CACHE_TAGS.products)
  refresh()
}

// --- Reservas ----------------------------------------------------------------

/** Solo dígitos. Un celular chileno de 9 dígitos (9XXXXXXXX) se completa con el 56 para WhatsApp. */
function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "")
  return /^9\d{8}$/.test(digits) ? `56${digits}` : digits
}

function parseReservationCustomer(formData: FormData): ReservationUpdate | string {
  const customerName = text(formData, "customerName")
  if (!customerName) return "Indica para quién es la reserva."
  return {
    customerName,
    customerPhone: normalizePhone(text(formData, "customerPhone")),
    note: text(formData, "note"),
    expiresOn: text(formData, "expiresOn") || null,
  }
}

/** Las líneas llegan como JSON en un campo oculto que arma el formulario en el cliente. */
function parseReservationItems(formData: FormData): ReservationItemInput[] | string {
  let raw: unknown
  try {
    raw = JSON.parse(text(formData, "items") || "[]")
  } catch {
    return "No se pudieron leer los productos de la reserva."
  }
  if (!Array.isArray(raw) || raw.length === 0) return "Agrega al menos un producto."

  const items: ReservationItemInput[] = []
  for (const [index, line] of raw.entries()) {
    const label = `Producto ${index + 1}`
    if (typeof line !== "object" || line === null) return `${label}: datos inválidos.`
    const { productId, size, color, quantity, unitPrice } = line as Record<string, unknown>
    if (typeof productId !== "string" || !productId) return `${label}: elige un producto.`
    if (typeof size !== "string" || typeof color !== "string") return `${label}: elige talla y color.`
    const qty = Number(quantity)
    if (!Number.isInteger(qty) || qty < 1) return `${label}: la cantidad debe ser 1 o más.`
    const priceText = typeof unitPrice === "string" ? unitPrice.replace(/[.\s$]/g, "") : ""
    const price = priceText ? Number(priceText) : null
    if (price !== null && (!Number.isInteger(price) || price < 0)) {
      return `${label}: el precio debe ser un número entero.`
    }
    items.push({ productId, size, color, quantity: qty, unitPrice: price })
  }
  return items
}

export async function createReservation(_prev: FormState, formData: FormData): Promise<FormState> {
  const customer = parseReservationCustomer(formData)
  if (typeof customer === "string") return { status: "error", message: customer }
  const items = parseReservationItems(formData)
  if (typeof items === "string") return { status: "error", message: items }

  const payload: ReservationInput = { ...customer, items }
  let reservation: Reservation
  try {
    reservation = await adminFetch<Reservation>("/reservations", { method: "POST", body: JSON.stringify(payload) })
  } catch (error) {
    return errorState(error)
  }
  // La reserva aparta stock: la tienda debe mostrar las unidades actualizadas.
  updateTag(CACHE_TAGS.products)
  redirect(`/admin/reservas/${reservation.id}?creada=1`)
}

export async function updateReservation(
  reservationId: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const customer = parseReservationCustomer(formData)
  if (typeof customer === "string") return { status: "error", message: customer }
  try {
    await adminFetch(`/reservations/${reservationId}`, { method: "PATCH", body: JSON.stringify(customer) })
  } catch (error) {
    return errorState(error)
  }
  refresh()
  return { status: "success", message: "Datos de la reserva guardados." }
}

export async function cancelReservation(reservationId: number): Promise<void> {
  await adminFetch(`/reservations/${reservationId}/cancel`, { method: "POST" })
  updateTag(CACHE_TAGS.products)
  refresh()
}

/** Los productos sin líneas se venden completos al precio de la reserva. */
export async function completeReservation(
  reservationId: number,
  lines: ReservationSaleLine[],
): Promise<FormState> {
  try {
    await adminFetch(`/reservations/${reservationId}/complete`, {
      method: "POST",
      body: JSON.stringify({ lines }),
    })
  } catch (error) {
    return errorState(error)
  }
  refresh()
  return { status: "success", message: "Venta registrada." }
}

export async function deleteReservation(reservationId: number): Promise<void> {
  await adminFetch(`/reservations/${reservationId}`, { method: "DELETE" })
  updateTag(CACHE_TAGS.products)
  redirect("/admin/reservas")
}
