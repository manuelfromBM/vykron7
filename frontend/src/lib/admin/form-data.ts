export function text(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

/** Separa por comas o saltos de línea y descarta vacíos. */
export function list(formData: FormData, key: string): string[] {
  return text(formData, key)
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function optionalInt(formData: FormData, key: string): number | null {
  const raw = text(formData, key).replace(/[.\s$]/g, "")
  if (!raw) return null
  const value = Number(raw)
  return Number.isInteger(value) ? value : Number.NaN
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const STOCK_FIELD_PREFIX = "stock:"

/** Nombre del input de stock de una variante. JSON para que tallas o colores con comas no se mezclen. */
export function stockFieldName(size: string, color: string): string {
  return STOCK_FIELD_PREFIX + JSON.stringify([size, color])
}

/** Inverso de stockFieldName; null si el campo no es de stock o viene malformado. */
export function parseStockFieldName(name: string): { size: string; color: string } | null {
  if (!name.startsWith(STOCK_FIELD_PREFIX)) return null
  try {
    const [size, color] = JSON.parse(name.slice(STOCK_FIELD_PREFIX.length)) as unknown[]
    return typeof size === "string" && typeof color === "string" ? { size, color } : null
  } catch {
    return null
  }
}
