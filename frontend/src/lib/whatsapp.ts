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

export type OrderMessageLine = {
  name: string
  size: string
  color: string
  quantity: number
  price: number
  url: string
}

/** Mensaje de compra con todos los productos del pedido, sus links y el total. */
export function orderMessage(brandName: string, lines: OrderMessageLine[]) {
  const units = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.quantity * line.price, 0)
  const detail = lines.map((line, index) => {
    const subtotal =
      line.quantity > 1
        ? `${line.quantity} × ${formatPrice(line.price)} = ${formatPrice(line.quantity * line.price)}`
        : formatPrice(line.price)
    return [
      `${index + 1}. *${line.name}*`,
      `   Talla: ${line.size} · Color: ${line.color} · Cantidad: ${line.quantity}`,
      `   Precio: ${subtotal}`,
      `   ${line.url}`,
    ].join("\n")
  })
  return [
    `¡Hola! Quiero hacer este pedido del catálogo de ${brandName}:`,
    "",
    detail.join("\n\n"),
    "",
    `*Total: ${formatPrice(total)}* (${units} ${units === 1 ? "prenda" : "prendas"})`,
    "",
    "¿Me confirman disponibilidad y cómo hago el pago? ¡Gracias!",
  ].join("\n")
}
