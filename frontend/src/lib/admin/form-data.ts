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
