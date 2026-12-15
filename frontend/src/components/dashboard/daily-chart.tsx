import type { Metrics } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatCompact, formatDay, formatInteger, formatLongDay, formatPrice, niceMax, pluralize } from "./format"

type Point = Metrics["daily"][number]

const TICKS = 4

const LABELS = { revenue: "Ingresos", profit: "Ganancia" } as const

/**
 * Columnas por día (ingresos o ganancia). Tooltip por columna con hover o foco (teclado).
 * Los días con ganancia negativa (venta bajo costo) se marcan con una franja roja sobre el cero.
 */
export function DailyChart({ daily, metric = "revenue" }: { daily: Point[]; metric?: "revenue" | "profit" }) {
  const max = niceMax(Math.max(...daily.map((d) => d[metric])), TICKS)
  const ticks = Array.from({ length: TICKS + 1 }, (_, i) => (max / TICKS) * (TICKS - i))
  const labelIndexes = new Set([0, Math.floor((daily.length - 1) / 2), daily.length - 1])

  return (
    <figure className="flex flex-col gap-2">
      <div className="flex h-56 gap-2">
        {/* Eje Y */}
        <div className="flex w-10 shrink-0 flex-col justify-between text-right text-[11px] text-muted-foreground tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {formatCompact(tick)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {/* Grilla: líneas finas y recesivas */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden>
            {ticks.map((tick) => (
              <div key={tick} className="h-px bg-border" />
            ))}
          </div>
          <ol className="relative flex h-full items-end gap-0.5" aria-label={`${LABELS[metric]} por día`}>
            {daily.map((point) => (
              <li key={point.date} className="group relative flex h-full flex-1 items-end justify-center">
                <span
                  tabIndex={0}
                  aria-label={`${formatLongDay(point.date)}: ${LABELS[metric].toLowerCase()} ${formatPrice(point[metric])}, ${pluralize(point.units, "unidad", "unidades")}, ${pluralize(point.clicks, "consulta", "consultas")}`}
                  className="absolute inset-0 rounded-sm outline-none hover:bg-foreground/5 focus-visible:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
                />
                <span
                  className={cn(
                    "pointer-events-none w-full max-w-6 transition-opacity group-hover:opacity-80",
                    point[metric] < 0 ? "h-[3px] bg-destructive" : "rounded-t-[4px] bg-primary"
                  )}
                  style={point[metric] < 0 ? undefined : { height: point[metric] > 0 ? `max(2px, ${(point[metric] / max) * 100}%)` : 0 }}
                />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-max -translate-x-1/2 rounded-lg bg-popover px-3 py-2 text-xs shadow-lg ring-1 ring-foreground/10 group-focus-within:block group-hover:block"
                >
                  <span className="block font-medium capitalize">{formatLongDay(point.date)}</span>
                  <span className={cn("block tabular-nums", point[metric] < 0 && "text-destructive")}>
                    {LABELS[metric]}: {formatPrice(point[metric])}
                  </span>
                  {metric === "profit" && (
                    <span className="block text-muted-foreground tabular-nums">Ingresos: {formatPrice(point.revenue)}</span>
                  )}
                  <span className="block text-muted-foreground tabular-nums">
                    {pluralize(point.units, "unidad", "unidades")} · {pluralize(point.clicks, "consulta", "consultas")}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* Eje X: solo inicio, mitad y fin para no saturar */}
      <div className="ml-12 flex text-[11px] text-muted-foreground" aria-hidden>
        {daily.map((point, index) => (
          <span key={point.date} className="relative flex-1">
            {labelIndexes.has(index) && (
              <span
                className={
                  index === 0
                    ? "absolute left-0 whitespace-nowrap"
                    : index === daily.length - 1
                      ? "absolute right-0 whitespace-nowrap"
                      : "absolute left-1/2 -translate-x-1/2 whitespace-nowrap"
                }
              >
                {formatDay(point.date)}
              </span>
            )}
          </span>
        ))}
      </div>
      <details className="mt-6 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Ver como tabla</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-lg ring-1 ring-foreground/10">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="sticky top-0 bg-card text-muted-foreground">
              <tr>
                <th className="p-2 font-medium">Día</th>
                <th className="p-2 text-right font-medium">Ingresos</th>
                <th className="p-2 text-right font-medium">Ganancia</th>
                <th className="p-2 text-right font-medium">Unidades</th>
                <th className="p-2 text-right font-medium">Consultas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[...daily].reverse().map((point) => (
                <tr key={point.date}>
                  <td className="p-2 capitalize">{formatLongDay(point.date)}</td>
                  <td className="p-2 text-right">{formatPrice(point.revenue)}</td>
                  <td className={cn("p-2 text-right", point.profit < 0 && "text-destructive")}>{formatPrice(point.profit)}</td>
                  <td className="p-2 text-right">{formatInteger(point.units)}</td>
                  <td className="p-2 text-right">{formatInteger(point.clicks)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
