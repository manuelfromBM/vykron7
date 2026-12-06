import type { Metadata } from "next"
import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MessageCircle } from "lucide-react"
import { ReservationItems } from "@/components/reservation-items"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ApiError, apiFetch } from "@/lib/api/client"
import { getSiteSettings } from "@/lib/api/public"
import { formatDay, formatTimestamp, reservationState } from "@/lib/reservations"
import type { PublicReservation, SiteSettings } from "@/lib/types"
import { buildWhatsAppLink } from "@/lib/whatsapp"

// Link privado que se comparte por WhatsApp: no debe aparecer en buscadores.
export const metadata: Metadata = {
  title: "Tu reserva",
  robots: { index: false, follow: false },
}

export default function PublicReservationPage({ params }: PageProps<"/reserva/[code]">) {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <Suspense fallback={<ReservationSkeleton />}>
        <ReservationView params={params} />
      </Suspense>
    </div>
  )
}

async function ReservationView({ params }: Pick<PageProps<"/reserva/[code]">, "params">) {
  const { code } = await params
  if (!/^[\w-]{8,32}$/.test(code)) notFound()

  let reservation: PublicReservation
  let site: SiteSettings
  try {
    // Sin caché: el estado de la reserva cambia desde el admin.
    ;[reservation, site] = await Promise.all([
      apiFetch<PublicReservation>(`/public/reservations/${code}`, { cache: "no-store" }),
      getSiteSettings(),
    ])
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  const state = reservationState(reservation)
  const whatsappHref = buildWhatsAppLink(
    site.whatsappNumber,
    `Hola! Soy ${reservation.customerName}, te escribo por mi reserva: ${reservation.items
      .map((item) => `${item.quantity} × ${item.productName} (${item.size}, ${item.color})`)
      .join(", ")}.`,
  )

  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-heading text-lg font-semibold">
            <Image src="/vykron7.jpeg" alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
            {site.brandName}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">Reserva</p>
            <Badge variant={state.variant}>{state.label}</Badge>
          </div>
          <h1 className="font-heading text-4xl">Para {reservation.customerName}</h1>
          <p className="text-sm text-muted-foreground">
            Creada el {formatTimestamp(reservation.createdAt)}
            {reservation.expiresOn && reservation.status === "activa" && (
              <>
                {" · "}
                <span className={reservation.expired ? "text-destructive" : "font-medium text-foreground"}>
                  {reservation.expired ? "Venció el" : "Reservado hasta el"} {formatDay(reservation.expiresOn)}
                </span>
              </>
            )}
          </p>
        </div>

        <StatusMessage reservation={reservation} />
        <ReservationItems reservation={reservation} />

        {reservation.status === "activa" && (
          <Button size="lg" render={<a href={whatsappHref} target="_blank" rel="noopener noreferrer" />}>
            <MessageCircle data-icon="inline-start" />
            Consultar por WhatsApp
          </Button>
        )}
      </main>
    </>
  )
}

function StatusMessage({ reservation }: { reservation: PublicReservation }) {
  const text =
    reservation.status === "vendida"
      ? "Esta reserva ya fue completada. ¡Gracias por tu compra!"
      : reservation.status === "cancelada"
        ? "Esta reserva fue cancelada. Si crees que es un error, escríbenos por WhatsApp."
        : reservation.expired
          ? "La fecha de tu reserva ya pasó. Escríbenos para ver si aún podemos guardártela."
          : "Estos productos están apartados para ti."
  return <p className="rounded-xl bg-muted/50 p-4 text-sm">{text}</p>
}

function ReservationSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-8 sm:px-6" aria-busy="true">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </div>
  )
}
