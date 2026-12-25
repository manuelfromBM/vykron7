import type { BatchReport } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

export { formatPrice }

const compactFormatter = new Intl.NumberFormat("es-CL", { notation: "compact", maximumFractionDigits: 1 })
const integerFormatter = new Intl.NumberFormat("es-CL")
// Las fechas de la API son días calendario ("2026-11-14"); se formatean en UTC para no correrlas un día.
const dayFormatter = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short", timeZone: "UTC" })
const longDayFormatter = new Intl.DateTimeFormat("es-CL", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })

export const formatCompact = (value: number) => compactFormatter.format(value)
export const formatInteger = (value: number) => integerFormatter.format(value)
/** "1 unidad", "3 unidades". */
export const pluralize = (count: number, singular: string, plural: string) =>
  `${formatInteger(count)} ${count === 1 ? singular : plural}`
export const formatDay = (isoDate: string) => dayFormatter.format(new Date(`${isoDate}T00:00:00Z`))
export const formatLongDay = (isoDate: string) => longDayFormatter.format(new Date(`${isoDate}T00:00:00Z`))

/** Máximo "redondo" del eje (1, 2, 2.5 o 5 × 10^n) para que las marcas queden en números limpios. */
export function niceMax(value: number, ticks = 4): number {
  if (value <= 0) return ticks
  const rawStep = value / ticks
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rawStep) ?? 10 * magnitude
  return step * ticks
}

/** Porcentaje del costo del lote que ya se recuperó con las ventas. */
export function recovered(batch: Pick<BatchReport, "revenue" | "totalCost">): number {
  return batch.totalCost > 0 ? Math.round((batch.revenue / batch.totalCost) * 100) : 0
}
