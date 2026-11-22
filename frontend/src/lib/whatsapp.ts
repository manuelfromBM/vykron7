export function buildWhatsAppLink(phone: string, message: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function productInquiryMessage(options: {
  name: string
  price: number
  size?: string
  color?: string
}) {
  const parts = [`Hola! Vi "${options.name}" en el catálogo y quiero consultar disponibilidad.`]
  if (options.size) parts.push(`Talla: ${options.size}.`)
  if (options.color) parts.push(`Color: ${options.color}.`)
  parts.push(`Precio: ${formatPrice(options.price)}.`)
  return parts.join(" ")
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value)
}
