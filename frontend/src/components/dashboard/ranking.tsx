import type { ReactNode } from "react"

export type RankingRow = { key: string; label: string; value: number; valueLabel: string; detail?: ReactNode }

/** Barras horizontales ordenadas: valor en la punta, detalle secundario debajo del nombre. */
export function Ranking({ rows, label, empty }: { rows: RankingRow[]; label: string; empty: ReactNode }) {
  if (rows.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">{empty}</p>
  const max = Math.max(...rows.map((row) => row.value), 1)

  return (
    <ol className="flex flex-col gap-3" aria-label={label}>
      {rows.map((row, index) => (
        <li key={row.key} className="grid grid-cols-[1.25rem_1fr] gap-x-2">
          <span className="text-sm text-muted-foreground tabular-nums">{index + 1}</span>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate">{row.label}</span>
              <span className="shrink-0 font-medium tabular-nums">{row.valueLabel}</span>
            </div>
            <div className="h-2 rounded-full bg-muted" aria-hidden>
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: row.value > 0 ? `max(4px, ${(row.value / max) * 100}%)` : 0 }}
              />
            </div>
            {row.detail && <p className="text-xs text-muted-foreground">{row.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
