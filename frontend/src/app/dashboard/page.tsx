import { Suspense } from "react"
import Link from "next/link"
import { PageSkeleton } from "@/components/admin/page-header"
import { DailyChart } from "@/components/dashboard/daily-chart"
import { formatInteger, formatPrice, pluralize } from "@/components/dashboard/format"
import { Ranking } from "@/components/dashboard/ranking"
import { StatTile } from "@/components/dashboard/stat-tile"
import { BatchesView } from "@/components/dashboard/batches-view"
import { adminFetch } from "@/lib/admin/api"
import type { Metrics, MetricsTotals } from "@/lib/types"
import { cn } from "@/lib/utils"

const PERIODS = [7, 30, 90] as const
const DEFAULT_PERIOD = 30

function parsePeriod(value: string | string[] | undefined): number {
  const days = Number(value)
  return (PERIODS as readonly number[]).includes(days) ? days : DEFAULT_PERIOD
}

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  )
}

const TABS = [
  { id: "resumen", label: "Resumen", href: "/dashboard" },
  { id: "lotes", label: "Lotes", href: "/dashboard?vista=lotes" },
] as const

async function Dashboard({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const params = await searchParams
  const view = params.vista === "lotes" ? "lotes" : "resumen"
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Secciones del dashboard" className="flex gap-1 border-b border-border">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === view ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 border-transparent px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
              tab.id === view && "border-primary font-medium text-foreground"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {view === "lotes" ? (
        <BatchesView selected={typeof params.lote === "string" ? params.lote : undefined} />
      ) : (
        <Summary days={parsePeriod(params.dias)} />
      )}
    </div>
  )
}

async function Summary({ days }: { days: number }) {
  const metrics = await adminFetch<Metrics>(`/metrics?days=${days}`)
  const { totals, previousTotals } = metrics
  const conversion = (t: Metrics["totals"]) => (t.whatsappClicks ? Math.round((t.orders / t.whatsappClicks) * 100) : 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Resumen de ventas</h1>
          <p className="text-sm text-muted-foreground">
            Ventas registradas en el admin y consultas por WhatsApp de los últimos {days} días.
          </p>
        </div>
        <nav aria-label="Periodo" className="flex rounded-lg bg-muted p-1 text-sm">
          {PERIODS.map((period) => (
            <Link
              key={period}
              href={`/dashboard?dias=${period}`}
              aria-current={period === days ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1 text-muted-foreground transition-colors hover:text-foreground",
                period === days && "bg-background font-medium text-foreground shadow-sm"
              )}
            >
              {period} días
            </Link>
          ))}
        </nav>
      </div>

      {totals.orders === 0 && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          Aún no hay ventas en este periodo. Regístralas en{" "}
          <Link href="/admin/pedidos" className="font-medium underline">
            Admin → Pedidos
          </Link>{" "}
          a medida que las cierres por WhatsApp.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile hero label="Ingresos" value={formatPrice(totals.revenue)} current={totals.revenue} previous={previousTotals.revenue} />
        <StatTile label="Pedidos" value={formatInteger(totals.orders)} current={totals.orders} previous={previousTotals.orders} />
        <StatTile label="Unidades vendidas" value={formatInteger(totals.units)} current={totals.units} previous={previousTotals.units} />
        <StatTile
          label="Ticket promedio"
          value={formatPrice(totals.averageOrderValue)}
          current={totals.averageOrderValue}
          previous={previousTotals.averageOrderValue}
        />
        <StatTile
          label="Consultas por WhatsApp"
          value={formatInteger(totals.whatsappClicks)}
          current={totals.whatsappClicks}
          previous={previousTotals.whatsappClicks}
        />
        <StatTile
          label="Conversión"
          value={`${conversion(totals)}%`}
          current={conversion(totals)}
          previous={conversion(previousTotals)}
          hint="Pedidos por cada consulta de WhatsApp"
        />
        <StatTile
          label="Ganancia"
          value={formatPrice(totals.profit)}
          current={totals.profit}
          previous={previousTotals.profit}
          hint={withoutCostHint(totals)}
        />
        <StatTile
          label="Margen"
          value={`${margin(totals)}%`}
          current={margin(totals)}
          previous={margin(previousTotals)}
          hint="Ganancia sobre lo vendido, en ventas con costo cargado"
        />
        {/* Sin comparación: el indicador marcaría en verde un aumento de descuentos. */}
        <StatTile
          label="Descuentos"
          value={formatPrice(totals.discounts)}
          hint="Lo que se dejó de cobrar al vender bajo el precio de lista"
        />
      </div>

      {metrics.visits && (
        <section aria-labelledby="visitas" className="flex flex-col gap-3">
          <h2 id="visitas" className="text-lg font-semibold">
            Visitas a la página principal
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatTile
              label="Visitas este mes"
              value={formatInteger(metrics.visits.thisMonth)}
              current={metrics.visits.thisMonth}
              previous={metrics.visits.previousMonth}
              hint="Comparado con el mes anterior completo"
            />
            <StatTile label="Visitas totales" value={formatInteger(metrics.visits.total)} hint="Desde que se empezó a medir" />
          </div>
        </section>
      )}

      <Panel title="Ingresos por día">
        <DailyChart daily={metrics.daily} />
      </Panel>

      <Panel title="Ganancia por día" description="Solo ventas con precio de costo cargado; en rojo, días con pérdida">
        <DailyChart daily={metrics.daily} metric="profit" />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Productos más vendidos" description="Por unidades vendidas">
          <Ranking
            label="Productos más vendidos"
            empty="Sin ventas en este periodo."
            rows={metrics.topProducts.map((p) => ({
              key: p.productId ?? `eliminado-${p.name}`,
              label: p.productId ? p.name : `${p.name} (eliminado)`,
              value: p.units,
              valueLabel: `${formatInteger(p.units)} u.`,
              detail: formatPrice(p.revenue),
            }))}
          />
        </Panel>
        <Panel title="Más consultados por WhatsApp" description="Clics en “Consultar por WhatsApp” del producto">
          <Ranking
            label="Productos más consultados"
            empty="Sin consultas en este periodo."
            rows={metrics.topClicked.map((p) => ({
              key: p.productId,
              label: p.name,
              value: p.clicks,
              valueLabel: formatInteger(p.clicks),
              detail: pluralize(p.units, "unidad vendida", "unidades vendidas"),
            }))}
          />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Productos con más ganancia" description="Solo ventas con precio de costo cargado">
          <Ranking
            label="Productos con más ganancia"
            empty="Sin ventas con costo cargado en este periodo."
            rows={metrics.topProfit.map((p) => ({
              key: p.productId ?? `eliminado-${p.name}`,
              label: p.productId ? p.name : `${p.name} (eliminado)`,
              value: p.profit,
              valueLabel: formatPrice(p.profit),
              detail: `Margen ${margin(p)}% · ${pluralize(p.units, "unidad", "unidades")}`,
            }))}
          />
        </Panel>
        <Panel title="Ventas por categoría" description="Por ingresos">
          <Ranking
            label="Ventas por categoría"
            empty="Sin ventas en este periodo."
            rows={(totals.orders ? metrics.byCategory : []).map((c) => ({
              key: c.category,
              label: c.label,
              value: c.revenue,
              valueLabel: formatPrice(c.revenue),
              detail: c.cost + c.profit > 0
                ? `${pluralize(c.units, "unidad", "unidades")} · ganancia ${formatPrice(c.profit)} (${margin(c)}%)`
                : pluralize(c.units, "unidad", "unidades"),
            }))}
          />
        </Panel>
      </div>
    </div>
  )
}

function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

/** Porcentaje de ganancia sobre los ingresos de las ventas con costo conocido. */
function margin({ profit, cost }: { profit: number; cost: number }): number {
  const revenueWithCost = profit + cost
  return revenueWithCost > 0 ? Math.round((profit / revenueWithCost) * 100) : 0
}

function withoutCostHint(totals: MetricsTotals): string | undefined {
  const count = totals.ordersWithoutCost
  if (count === 0) return undefined
  return `${count === 1 ? "1 venta no cuenta" : `${count} ventas no cuentan`}: su producto no tenía precio de costo`
}
