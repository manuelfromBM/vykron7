import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { adminFetch } from "@/lib/admin/api"
import { formatDay, formatTimestamp, reservationState } from "@/lib/reservations"
import type { Reservation } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

export const metadata: Metadata = { title: "Reservas" }

export default function ReservationsPage() {
  return (
    <>
      <PageHeader
        title="Reservas"
        description="Productos apartados para un cliente. Cada reserva tiene un link para compartírselo."
        actions={
          <Button render={<Link href="/admin/reservas/nueva" />}>
            <Plus data-icon="inline-start" />
            Nueva reserva
          </Button>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <ReservationList />
      </Suspense>
    </>
  )
}

async function ReservationList() {
  const reservations = await adminFetch<Reservation[]>("/reservations")
  if (reservations.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">Todavía no hay reservas.</p>
  }
  const open = reservations.filter((r) => r.status === "activa")
  const closed = reservations.filter((r) => r.status !== "activa")

  return (
    <div className="flex flex-col gap-10">
      <ReservationGroup title="Activas" reservations={open} empty="No hay reservas activas." />
      {closed.length > 0 && <ReservationGroup title="Historial" reservations={closed} />}
    </div>
  )
}

function ReservationGroup({
  title,
  reservations,
  empty,
}: {
  title: string
  reservations: Reservation[]
  empty?: string
}) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">
        {title} <span className="text-sm font-normal text-muted-foreground">({reservations.length})</span>
      </h2>
      {reservations.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          {reservations.map((reservation) => {
            const state = reservationState(reservation)
            return (
              <li key={reservation.id}>
                <Link
                  href={`/admin/reservas/${reservation.id}`}
                  className="flex flex-wrap items-center gap-3 p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      #{reservation.id} · {reservation.customerName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {reservation.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {reservation.expiresOn
                      ? `Hasta ${formatDay(reservation.expiresOn, "medium")}`
                      : `Creada ${formatTimestamp(reservation.createdAt)}`}
                  </span>
                  <Badge variant={state.variant}>{state.label}</Badge>
                  <span className="w-24 text-right text-sm font-medium tabular-nums">
                    {formatPrice(reservation.total)}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
