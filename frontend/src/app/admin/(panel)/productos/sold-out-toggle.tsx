"use client"

import { useOptimistic, useTransition } from "react"
import { Eye, EyeOff } from "lucide-react"
import { setShowSoldOut } from "@/app/admin/actions"

export function SoldOutToggle({ showSoldOut, soldOutCount }: { showSoldOut: boolean; soldOutCount: number }) {
  const [pending, startTransition] = useTransition()
  const [visible, setVisible] = useOptimistic(showSoldOut)

  function toggle() {
    startTransition(async () => {
      setVisible(!visible)
      await setShowSoldOut(!visible)
    })
  }

  const countLabel =
    soldOutCount === 0
      ? "Ahora no hay productos agotados."
      : soldOutCount === 1
        ? "Hay 1 producto agotado."
        : `Hay ${soldOutCount} productos agotados.`

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        {visible ? (
          <Eye className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        ) : (
          <EyeOff className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        )}
        <div>
          <p id="sold-out-toggle-label" className="font-medium">
            Mostrar productos agotados en el catálogo
          </p>
          <p className="text-sm text-muted-foreground">
            {visible
              ? "Se ven en la tienda con la franja “Agotado”."
              : "Están ocultos en la tienda; reaparecen solos cuando vuelvas a cargar stock."}{" "}
            {countLabel}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={visible}
        aria-labelledby="sold-out-toggle-label"
        onClick={toggle}
        disabled={pending}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center self-end rounded-full transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-70 sm:self-auto ${
          visible ? "bg-primary" : "bg-input"
        }`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${
            visible ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  )
}
