import Link from "next/link"
import { formatInteger, formatPrice, recovered } from "@/components/dashboard/format"
import { adminFetch } from "@/lib/admin/api"
import type { BatchReport } from "@/lib/types"
import { cn } from "@/lib/utils"
import { BatchDetail } from "./batch-detail"

/** En la URL, "Sin lote" no puede ir como "" (sería igual a no elegir nada). */
const NO_BATCH_PARAM = "sin-lote"

const batchParam = (name: string) => (name === "" ? NO_BATCH_PARAM : name)
const batchLabel = (name: string) => name || "Sin lote"
const batchHref = (name: string) => `/dashboard?vista=lotes&lote=${encodeURIComponent(batchParam(name))}`

export async function BatchesView({ selected }: { selected?: string }) {
  const batches = await adminFetch<BatchReport[]>("/metrics/batches")

  if (batches.length === 0) {
    return <p className="py-12 text-center text-muted-foreground">Aún no hay productos.</p>
  }

  const current = batches.find((batch) => batchParam(batch.name) === selected) ?? batches[0]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Ventas por lote</h1>
        <p className="text-sm text-muted-foreground">
          Todo el historial, agrupado por el lote de cada producto (se asigna en Admin → Productos).
        </p>
      </div>

      <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Lote</th>
                <th className="px-4 py-3 text-right font-medium">Costo del lote</th>
                <th className="px-4 py-3 text-right font-medium">Vendidas</th>
                <th className="px-4 py-3 text-right font-medium">Quedan</th>
                <th className="px-4 py-3 text-right font-medium">Ingresos</th>
                <th className="px-4 py-3 text-right font-medium">Ganancia real</th>
                <th className="px-4 py-3 text-right font-medium">Recuperado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((batch) => {
                const active = batch === current
                return (
                  <tr key={batch.name} className={cn("transition-colors hover:bg-muted/50", active && "bg-muted/60")}>
                    <td className="px-4 py-3">
                      <Link
                        href={batchHref(batch.name)}
                        aria-current={active ? "true" : undefined}
                        className={cn("hover:underline", active ? "font-semibold" : "font-medium", !batch.name && "italic")}
                      >
                        {batchLabel(batch.name)}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatPrice(batch.totalCost)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInteger(batch.unitsSold)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInteger(batch.stock)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatPrice(batch.revenue)}</td>
                    <td className={cn("px-4 py-3 text-right tabular-nums", batch.profit < 0 && "text-destructive")}>
                      {formatPrice(batch.profit)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{batch.totalCost > 0 ? `${recovered(batch)}%` : "—"}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* key: al cambiar de lote se reinician los precios de venta proyectados. */}
      <BatchDetail key={current.name} batch={current} label={batchLabel(current.name)} />
    </div>
  )
}
