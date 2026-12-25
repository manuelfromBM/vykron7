"use client"

import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { formatInteger, formatPrice, recovered } from "@/components/dashboard/format"
import { StatTile } from "@/components/dashboard/stat-tile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { BatchProduct, BatchReport } from "@/lib/types"
import { cn } from "@/lib/utils"

const monthFormatter = new Intl.DateTimeFormat("es-CL", { month: "long", year: "numeric", timeZone: "UTC" })
const formatMonth = (month: string) => monthFormatter.format(new Date(`${month}-01T00:00:00Z`))

const productKey = (product: BatchProduct) => product.productId ?? `eliminado:${product.name}`

/** "12.990", "$12.990" → 12990. Vacío o inválido → null (se usa el precio de lista). */
function parsePrice(value: string): number | null {
  const digits = value.replace(/[^\d]/g, "")
  return digits ? Number(digits) : null
}

/**
 * Detalle de un lote con proyección: cada producto con stock tiene un "precio de venta" editable
 * (parte en el precio de lista) para estimar cuánto se ganaría vendiendo lo que queda a ese precio.
 * Es solo una simulación: no cambia el precio del producto ni se guarda.
 */
export function BatchDetail({ batch, label }: { batch: BatchReport; label: string }) {
  const [prices, setPrices] = useState<Record<string, string>>({})

  const saleable = batch.products.filter((product) => product.productId && product.stock > 0)
  const priceOf = (product: BatchProduct) => parsePrice(prices[productKey(product)] ?? "") ?? product.price
  const remainingRevenue = saleable.reduce((sum, product) => sum + product.stock * priceOf(product), 0)
  const estimatedRevenue = batch.revenue + remainingRevenue
  const estimatedProfit = estimatedRevenue - batch.totalCost
  const estimatedMargin = estimatedRevenue > 0 ? Math.round((estimatedProfit / estimatedRevenue) * 100) : 0
  const edited = Object.values(prices).some((value) => value.trim() !== "")

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold">{label}</h2>

      {batch.productsWithoutCost > 0 && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          {batch.productsWithoutCost === 1 ? "1 producto" : `${batch.productsWithoutCost} productos`} de este lote no
          tiene precio de costo: su costo no se suma y la ganancia sale más alta de lo real. Cárgalo en Admin → Productos.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile hero label="Costo del lote" value={formatPrice(batch.totalCost)} hint={`${formatInteger(batch.unitsSold + batch.stock)} unidades en total`} />
        <StatTile
          label="Vendido hasta ahora"
          value={formatPrice(batch.revenue)}
          hint={`${formatInteger(batch.unitsSold)} u. · recuperado ${recovered(batch)}% del costo`}
        />
        <StatTile label="Ganancia real" value={formatPrice(batch.profit)} hint="De lo ya vendido, a lo que realmente se cobró" />
        <StatTile
          label="Por vender (estimado)"
          value={formatPrice(remainingRevenue)}
          hint={`${formatInteger(batch.stock)} u. que quedan, a los precios de venta de abajo`}
        />
        <StatTile
          hero
          label="Ganancia estimada del lote"
          value={formatPrice(estimatedProfit)}
          hint={`Si vendes todo lo que queda · margen ${estimatedMargin}%`}
        />
        <StatTile label="Ingreso total estimado" value={formatPrice(estimatedRevenue)} hint="Lo vendido + lo que queda por vender" />
      </div>

      <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Productos del lote</h3>
            <p className="text-xs text-muted-foreground">
              Cambia el <strong>precio de venta</strong> para proyectar si vendes lo que queda a otro precio. Es solo
              una simulación: no cambia el precio en la tienda.
            </p>
          </div>
          {edited && (
            <Button variant="outline" size="sm" onClick={() => setPrices({})}>
              <RotateCcw data-icon="inline-start" />
              Volver a precios de lista
            </Button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-2 pr-4 font-medium">Producto</th>
                <th className="px-2 py-2 text-right font-medium">Costo u.</th>
                <th className="px-2 py-2 text-right font-medium">Vendidas</th>
                <th className="px-2 py-2 text-right font-medium">Ingresos</th>
                <th className="px-2 py-2 text-right font-medium">Quedan</th>
                <th className="px-2 py-2 text-right font-medium">Precio de venta</th>
                <th className="py-2 pl-2 text-right font-medium">Ganancia estimada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batch.products.map((product) => {
                const key = productKey(product)
                const canProject = product.productId !== null && product.stock > 0
                const price = priceOf(product)
                // Lo ya ganado + lo que dejaría el resto al precio elegido (solo si hay costo).
                const projected =
                  product.costPrice === null
                    ? null
                    : product.revenue - product.soldCost + (canProject ? product.stock * (price - product.costPrice) : 0)
                return (
                  <tr key={key}>
                    <td className="max-w-56 truncate py-2 pr-4">
                      {product.name}
                      {!product.productId && <span className="text-muted-foreground"> (eliminado)</span>}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {product.costPrice === null ? <span className="text-muted-foreground">sin costo</span> : formatPrice(product.costPrice)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatInteger(product.unitsSold)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatPrice(product.revenue)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatInteger(product.stock)}</td>
                    <td className="px-2 py-1.5 text-right">
                      {canProject ? (
                        <Input
                          aria-label={`Precio de venta de ${product.name}`}
                          inputMode="numeric"
                          value={prices[key] ?? ""}
                          placeholder={formatPrice(product.price)}
                          onChange={(event) => setPrices((prev) => ({ ...prev, [key]: event.target.value }))}
                          className={cn(
                            "ml-auto h-8 w-28 text-right tabular-nums",
                            product.costPrice !== null && price < product.costPrice && "text-destructive"
                          )}
                        />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td
                      className={cn(
                        "py-2 pl-2 text-right tabular-nums",
                        projected !== null && projected < 0 && "text-destructive"
                      )}
                    >
                      {projected === null ? <span className="text-muted-foreground">—</span> : formatPrice(projected)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <h3 className="text-lg font-semibold">Ventas por mes</h3>
        <p className="mb-4 text-xs text-muted-foreground">
          A lo que realmente se cobró en cada venta. Costo y ganancia solo de ventas con precio de costo cargado.
        </p>
        {batch.months.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Este lote aún no tiene ventas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Mes</th>
                  <th className="px-2 py-2 text-right font-medium">Unidades</th>
                  <th className="px-2 py-2 text-right font-medium">Ingresos</th>
                  <th className="px-2 py-2 text-right font-medium">Costo</th>
                  <th className="py-2 pl-2 text-right font-medium">Ganancia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batch.months.map((month) => (
                  <tr key={month.month}>
                    <td className="py-2 pr-4 capitalize">{formatMonth(month.month)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatInteger(month.units)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatPrice(month.revenue)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatPrice(month.cost)}</td>
                    <td className={cn("py-2 pl-2 text-right tabular-nums", month.profit < 0 && "text-destructive")}>
                      {formatPrice(month.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
