import type { PublicReservation } from "@/lib/types"

const dateFormatter = new Intl.DateTimeFormat("es-CL", { dateStyle: "long" })
const shortDateFormatter = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" })

/** "2026-12-24" → "24 de diciembre de 2026". Mediodía para que ninguna zona horaria cambie el día. */
export function formatDay(day: string, style: "long" | "medium" = "long"): string {
  const date = new Date(`${day}T12:00:00`)
  return (style === "long" ? dateFormatter : shortDateFormatter).format(date)
}

/** Fechas con hora que la API entrega en UTC sin zona. */
export function formatTimestamp(value: string): string {
  return shortDateFormatter.format(new Date(`${value}Z`))
}

export type ReservationState = { label: string; variant: "default" | "secondary" | "destructive" | "outline" }

export function reservationState(reservation: Pick<PublicReservation, "status" | "expired">): ReservationState {
  if (reservation.status === "vendida") return { label: "Vendida", variant: "secondary" }
  if (reservation.status === "cancelada") return { label: "Cancelada", variant: "outline" }
  if (reservation.expired) return { label: "Vencida", variant: "destructive" }
  return { label: "Activa", variant: "default" }
}

export function reservationPath(code: string): string {
  return `/reserva/${code}`
}
