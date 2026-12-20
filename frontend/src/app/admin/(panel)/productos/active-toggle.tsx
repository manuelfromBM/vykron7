"use client"

import { useOptimistic, useTransition } from "react"
import { setProductActive } from "@/app/admin/actions"

/** Interruptor de la lista de productos: activo = se ve en la tienda. */
export function ActiveToggle({ productId, productName, active }: { productId: string; productName: string; active: boolean }) {
  const [pending, startTransition] = useTransition()
  const [on, setOn] = useOptimistic(active)

  function toggle() {
    startTransition(async () => {
      setOn(!on)
      await setProductActive(productId, !on)
    })
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`${productName}: ${on ? "activo" : "inactivo"}`}
      title={on ? "Activo: se ve en la tienda" : "Inactivo: oculto en la tienda"}
      onClick={toggle}
      disabled={pending}
      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-70 ${
        on ? "bg-primary" : "bg-input"
      }`}
    >
      <span
        className={`inline-block size-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : "translate-x-1"}`}
      />
    </button>
  )
}
