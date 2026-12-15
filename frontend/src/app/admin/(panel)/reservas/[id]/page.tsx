import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, XCircle } from "lucide-react"
import { ConfirmButton } from "@/components/admin/confirm-button"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { ReservationItems } from "@/components/reservation-items"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  cancelReservation,
  completeReservation,
  deleteReservation,
  updateReservation,
} from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import { ApiError } from "@/lib/api/client"
import { formatDay, formatTimestamp, reservationPath, reservationState } from "@/lib/reservations"
import type { AdminProduct, Reservation } from "@/lib/types"
import { CompleteSaleForm } from "../complete-sale-form"
import { EditReservationForm } from "../edit-reservation-form"
import { ShareLink } from "../share-link"

export const metadata: Metadata = { title: "Reserva" }

export default function ReservationPage({ params, searchParams }: PageProps<"/admin/reservas/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReservationDetail params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function ReservationDetail({ params, searchParams }: PageProps<"/admin/reservas/[id]">) {
  const { id } = await params
  const { creada } = await searchParams
  if (!/^\d+$/.test(id)) notFound()

  let reservation: Reservation
  try {
    reservation = await adminFetch<Reservation>(`/reservations/${id}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  const state = reservationState(reservation)
  const active = reservation.status === "activa"
  // Costos para mostrar la ganancia al rebajar; solo hacen falta si todavía se puede vender.
  const costs: Record<string, number | null> = active
    ? Object.fromEntries(
        (await adminFetch<AdminProduct[]>("/admin/products")).map((p) => [p.id, p.costPrice]),
      )
    : {}

  return (
    <>
      <Button variant="ghost" size="sm" className="mb-2" render={<Link href="/admin/reservas" />}>
        <ArrowLeft data-icon="inline-start" />
        Reservas
      </Button>
      <PageHeader
        title={`Reserva #${reservation.id} · ${reservation.customerName}`}
        description={
          creada
            ? "Reserva creada. Las unidades ya quedaron apartadas del stock."
            : `Creada el ${formatTimestamp(reservation.createdAt)}`
        }
        actions={<Badge variant={state.variant}>{state.label}</Badge>}
      />

      <div className="flex flex-col gap-8">
        {active && (
          <section className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
            <div>
              <h2 className="font-semibold">Pasar a venta</h2>
              <p className="text-sm text-muted-foreground">
                {reservation.expired
                  ? `Venció el ${formatDay(reservation.expiresOn!)}. Las unidades siguen apartadas hasta que la canceles.`
                  : reservation.expiresOn
                    ? `Reservado hasta el ${formatDay(reservation.expiresOn)}.`
                    : "Sin fecha límite."}
              </p>
            </div>
            <CompleteSaleForm
              items={reservation.items}
              costs={costs}
              action={completeReservation.bind(null, reservation.id)}
            />
            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              <ConfirmButton
                action={cancelReservation.bind(null, reservation.id)}
                confirmMessage="¿Cancelar la reserva? Las unidades vuelven al stock."
                pendingLabel="Cancelando…"
              >
                <XCircle data-icon="inline-start" />
                Cancelar y liberar stock
              </ConfirmButton>
            </div>
          </section>
        )}

        {reservation.status === "vendida" && (
          <p className="rounded-xl bg-muted/50 p-4 text-sm">
            Vendida el {formatTimestamp(reservation.closedAt!)}. Las ventas quedaron registradas en{" "}
            <Link href="/admin/pedidos" className="underline">Pedidos</Link> con la nota «Reserva #{reservation.id}».
          </p>
        )}
        {reservation.status === "cancelada" && (
          <p className="rounded-xl bg-muted/50 p-4 text-sm">
            Cancelada el {formatTimestamp(reservation.closedAt!)}. Las unidades volvieron al stock.
          </p>
        )}

        <section>
          <h2 className="mb-3 text-lg font-semibold">Productos</h2>
          <ReservationItems reservation={reservation} />
        </section>

        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-semibold">Link para el cliente</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Muestra los productos, montos y total. No incluye el teléfono ni la nota interna.
          </p>
          <ShareLink
            path={reservationPath(reservation.code)}
            customerName={reservation.customerName}
            phone={reservation.customerPhone}
          />
        </section>

        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="mb-3 font-semibold">Datos del cliente</h2>
          <EditReservationForm action={updateReservation.bind(null, reservation.id)} reservation={reservation} />
        </section>

        <div className="flex justify-end">
          <DeleteButton
            action={deleteReservation.bind(null, reservation.id)}
            confirmMessage={
              active
                ? `¿Eliminar la reserva de ${reservation.customerName}? Las unidades vuelven al stock.`
                : `¿Eliminar la reserva de ${reservation.customerName}? Las ventas ya registradas se mantienen.`
            }
            label="Eliminar reserva"
          />
        </div>
      </div>
    </>
  )
}
