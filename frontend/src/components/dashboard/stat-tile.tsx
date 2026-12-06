import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

export function StatTile({
  label,
  value,
  current,
  previous,
  hero = false,
  hint,
}: {
  label: string
  value: string
  current?: number
  /** Sin valor anterior no se muestra la comparación. */
  previous?: number
  hero?: boolean
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn("font-sans font-semibold tabular-nums", hero ? "text-5xl" : "text-3xl")}>{value}</p>
      {current !== undefined && previous !== undefined && <Delta current={current} previous={previous} />}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Delta({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) {
    return <p className="text-xs text-muted-foreground">{current === 0 ? "Sin datos aún" : "Sin datos del periodo anterior"}</p>
  }
  const change = Math.round(((current - previous) / previous) * 100)
  const Icon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus
  return (
    <p className="flex items-center gap-1 text-xs text-muted-foreground">
      <Icon className="size-3.5" aria-hidden />
      <span className="font-medium text-foreground tabular-nums">
        {change > 0 ? "+" : ""}
        {change}%
      </span>
      vs. periodo anterior
    </p>
  )
}
