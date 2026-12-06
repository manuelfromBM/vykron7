import Image from "next/image"
import type { PublicReservation } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

/** Detalle de productos con subtotales y total. Se usa en el admin y en el link del cliente. */
export function ReservationItems({ reservation }: { reservation: PublicReservation }) {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <ul className="divide-y divide-border">
        {reservation.items.map((item, index) => (
          <li key={index} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-20">
              {item.image && (
                <Image src={item.image} alt={item.productName} fill sizes="80px" className="object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{item.productName}</p>
              <p className="text-sm text-muted-foreground">
                Talla {item.size} · {item.color}
              </p>
              <p className="text-sm text-muted-foreground tabular-nums">
                {item.quantity} × {formatPrice(item.unitPrice)}
              </p>
            </div>
            <p className="font-medium tabular-nums">{formatPrice(item.quantity * item.unitPrice)}</p>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/40 p-3 sm:p-4">
        <p className="text-sm text-muted-foreground">
          {reservation.totalUnits} {reservation.totalUnits === 1 ? "producto" : "productos"}
        </p>
        <p className="text-lg font-semibold tabular-nums">
          <span className="mr-2 text-sm font-normal text-muted-foreground">Total</span>
          {formatPrice(reservation.total)}
        </p>
      </div>
    </div>
  )
}
