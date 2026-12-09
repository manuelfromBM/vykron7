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

/**
 * Nombre del input de stock de una variante. Talla y color van con encodeURIComponent para que
 * comas o "|" no se mezclen. No usar JSON: el navegador envía las comillas del nombre como %22
 * y el parser de server actions de Next no las decodifica, así que el campo se perdía.
 */
export function stockFieldName(size: string, color: string): string {
  return `${STOCK_FIELD_PREFIX}${encodeURIComponent(size)}|${encodeURIComponent(color)}`
}

/** Inverso de stockFieldName; null si el campo no es de stock o viene malformado. */
export function parseStockFieldName(name: string): { size: string; color: string } | null {
  if (!name.startsWith(STOCK_FIELD_PREFIX)) return null
  const parts = name.slice(STOCK_FIELD_PREFIX.length).split("|")
  if (parts.length !== 2) return null
  try {
    return { size: decodeURIComponent(parts[0]), color: decodeURIComponent(parts[1]) }
  } catch {
    return null
  }
}
