import { Flame, Sparkles, Tag } from "lucide-react"
import type { ReactNode } from "react"
import { LOW_STOCK_THRESHOLD, totalStock } from "@/lib/stock"
import type { Product } from "@/lib/types"

/** Etiquetas sólidas para ir sobre la foto: colores fijos para que se lean en cualquier imagen y tema. */
function StatusBadge({ className, icon, children }: { className: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold uppercase tracking-wide shadow-md ring-1 ring-black/10 [&>svg]:size-3.5 ${className}`}
    >
      {icon}
      {children}
    </span>
  )
}

function discountPercent(product: Product): number | null {
  if (!product.compareAtPrice || product.compareAtPrice <= product.price) return null
  return Math.round((1 - product.price / product.compareAtPrice) * 100)
}

/** Badges de la esquina: últimas unidades, oferta y nuevo. El agotado va como franja aparte. */
export function ProductStatusBadges({ product }: { product: Product }) {
  const stock = totalStock(product)
  const soldOut = stock === 0
  // Con pocas unidades se avisa solo, aunque no tenga el tag; el tag manual sin stock bajo también vale.
  const lowStock = !soldOut && (stock <= LOW_STOCK_THRESHOLD || product.tags.includes("Últimas unidades"))
  const discount = discountPercent(product)
  const onSale = product.tags.includes("Oferta") || discount !== null

  if (!lowStock && !onSale && !product.tags.includes("Nuevo")) return null

  return (
    <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5">
      {lowStock && (
        <StatusBadge className="bg-red-600 text-white" icon={<Flame className="motion-safe:animate-pulse" />}>
          {stock === 1 ? "¡Última unidad!" : stock <= LOW_STOCK_THRESHOLD ? `¡Quedan ${stock}!` : "Últimas unidades"}
        </StatusBadge>
      )}
      {onSale && (
        <StatusBadge className="bg-amber-400 text-amber-950" icon={<Tag />}>
          {discount !== null ? `Oferta −${discount}%` : "Oferta"}
        </StatusBadge>
      )}
      {product.tags.includes("Nuevo") && (
        <StatusBadge className="bg-emerald-600 text-white" icon={<Sparkles />}>
          Nuevo
        </StatusBadge>
      )}
    </div>
  )
}

/** Franja que cruza la foto cuando no queda stock de ninguna variante. */
export function SoldOutBand({ label = "Agotado" }: { label?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 bg-neutral-950/85 py-2 text-center text-sm font-extrabold uppercase tracking-[0.25em] text-white shadow-lg">
      {label}
    </div>
  )
}
