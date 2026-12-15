"use client"

import { useState, useTransition } from "react"
import { CheckCircle2, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { FormState } from "@/lib/admin/form-state"
import type { ReservationItem, ReservationSaleLine } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

/** Unidades de un producto que se venden a otro precio, con su motivo. */
type Rebate = { key: number; quantity: string; price: string; reason: string }

/** Mismo parseo que optionalInt() en form-data.ts: acepta "15.000" o "$15000". */
function parseInt0(value: string): number | null {
  const raw = value.replace(/[.\s$]/g, "")
  if (!raw) return null
  const parsed = Number(raw)
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null
}

let nextKey = 0

/**
 * Pasa la reserva a venta. Por defecto cada unidad va al precio de la reserva; con "Rebajar
 * unidades" se separan algunas (ej. 1 de 5 poleras) a otro precio con su glosa.
 */
export function CompleteSaleForm({
  items,
  costs,
  action,
}: {
  items: ReservationItem[]
  /** Precio de costo actual de cada producto (por productId). */
  costs: Record<string, number | null>
  action: (lines: ReservationSaleLine[]) => Promise<FormState>
}) {
  const [rebates, setRebates] = useState<Record<number, Rebate[]>>({})
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  const rebatesOf = (index: number) => rebates[index] ?? []
  const setItemRebates = (index: number, next: Rebate[]) => setRebates((prev) => ({ ...prev, [index]: next }))
  const soldWithRebate = (index: number) => rebatesOf(index).reduce((sum, r) => sum + (parseInt0(r.quantity) ?? 0), 0)

  const total = items.reduce((sum, item, index) => {
    const rebated = rebatesOf(index).reduce(
      (acc, r) => acc + (parseInt0(r.quantity) ?? 0) * (parseInt0(r.price) ?? item.unitPrice),
      0,
    )
    return sum + rebated + Math.max(item.quantity - soldWithRebate(index), 0) * item.unitPrice
  }, 0)
  const listTotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  function buildLines(): ReservationSaleLine[] | string {
    const lines: ReservationSaleLine[] = []
    for (const [index, item] of items.entries()) {
      const itemRebates = rebatesOf(index)
      if (itemRebates.length === 0) continue
      for (const rebate of itemRebates) {
        const quantity = parseInt0(rebate.quantity)
        const unitPrice = parseInt0(rebate.price)
        if (!quantity) return `${item.productName}: la cantidad rebajada debe ser 1 o más.`
        if (unitPrice === null) return `${item.productName}: escribe el precio al que vendiste.`
        if (unitPrice < item.unitPrice && !rebate.reason.trim()) {
          return `${item.productName}: escribe el motivo de vender a ${formatPrice(unitPrice)}.`
        }
        lines.push({ itemIndex: index, quantity, unitPrice, discountReason: rebate.reason.trim() })
      }
      const rest = item.quantity - soldWithRebate(index)
      if (rest < 0) return `${item.productName}: rebajaste más unidades (${soldWithRebate(index)}) de las reservadas (${item.quantity}).`
      if (rest > 0) lines.push({ itemIndex: index, quantity: rest, unitPrice: item.unitPrice, discountReason: "" })
    }
    return lines
  }

  function submit() {
    const lines = buildLines()
    if (typeof lines === "string") {
      setError(lines)
      return
    }
    if (!window.confirm(`¿Registrar la venta por ${formatPrice(total)}? Quedará en Pedidos.`)) return
    setError("")
    startTransition(async () => {
      const result = await action(lines)
      if (result.status === "error") setError(result.message)
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => {
          const itemRebates = rebatesOf(index)
          const rest = item.quantity - soldWithRebate(index)
          const cost = item.productId ? (costs[item.productId] ?? null) : null
          return (
            <li key={index} className="flex flex-col gap-3 rounded-lg bg-muted/40 p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  {item.productName}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    · {item.size} · {item.color}
                  </span>
                </p>
                <p className={`text-sm tabular-nums ${rest < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                  {itemRebates.length > 0 ? `${Math.max(rest, 0)} de ${item.quantity}` : item.quantity} ×{" "}
                  {formatPrice(item.unitPrice)} (precio normal)
                </p>
              </div>

              {itemRebates.map((rebate, rebateIndex) => {
                const update = (patch: Partial<Rebate>) =>
                  setItemRebates(
                    index,
                    itemRebates.map((r) => (r.key === rebate.key ? { ...r, ...patch } : r)),
                  )
                const price = parseInt0(rebate.price)
                const needsReason = price !== null && price < item.unitPrice
                return (
                  <div key={rebate.key} className="flex flex-col gap-2 rounded-md bg-card p-3 ring-1 ring-foreground/10">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">Rebaja {rebateIndex + 1}</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Quitar rebaja"
                        onClick={() => setItemRebates(index, itemRebates.filter((r) => r.key !== rebate.key))}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <div className="grid grid-cols-[5rem_1fr] gap-2">
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        Unidades
                        <Input
                          inputMode="numeric"
                          value={rebate.quantity}
                          onChange={(event) => update({ quantity: event.target.value })}
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        Precio por unidad
                        <Input
                          inputMode="numeric"
                          value={rebate.price}
                          placeholder={String(item.unitPrice)}
                          onChange={(event) => update({ price: event.target.value })}
                        />
                      </label>
                    </div>
                    {cost !== null && (
                      <p className="text-xs text-muted-foreground">
                        Costo {formatPrice(cost)}
                        {price !== null && ` · ganancia ${formatPrice(price - cost)} por unidad`} ·{" "}
                        <button
                          type="button"
                          className="underline underline-offset-2 hover:text-foreground"
                          onClick={() => update({ price: String(cost) })}
                        >
                          usar precio costo
                        </button>
                      </p>
                    )}
                    {needsReason && (
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        Motivo ({formatPrice(item.unitPrice - price)} menos por unidad)
                        <Textarea
                          rows={2}
                          maxLength={500}
                          value={rebate.reason}
                          placeholder="Ej.: se vendió a precio costo porque tenía una mancha"
                          onChange={(event) => update({ reason: event.target.value })}
                        />
                      </label>
                    )}
                  </div>
                )
              })}

              {rest > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="self-start"
                  onClick={() =>
                    setItemRebates(index, [...itemRebates, { key: nextKey++, quantity: "1", price: "", reason: "" }])
                  }
                >
                  <Plus data-icon="inline-start" />
                  Vender unidades a otro precio
                </Button>
              )}
            </li>
          )
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p className="text-sm">
          Total a registrar: <strong className="tabular-nums">{formatPrice(total)}</strong>
          {total < listTotal && (
            <span className="text-muted-foreground"> ({formatPrice(listTotal - total)} en rebajas)</span>
          )}
        </p>
        <Button type="button" onClick={submit} disabled={pending}>
          <CheckCircle2 data-icon="inline-start" />
          {pending ? "Registrando…" : "Pasar a venta"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
