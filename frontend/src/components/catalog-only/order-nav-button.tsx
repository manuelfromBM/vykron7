"use client"

import { ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { setOrderPanelOpen, useCartUnits } from "@/lib/cart"

/** Botón del nav: con productos en el pedido abre el panel para enviarlo; si está vacío, abre WhatsApp. */
export function OrderNavButton({ whatsappHref }: { whatsappHref: string }) {
  const units = useCartUnits()

  if (units > 0) {
    return (
      <Button onClick={() => setOrderPanelOpen(true)}>
        <ShoppingBag />
        <span className="hidden sm:inline">Ver pedido</span> ({units})
      </Button>
    )
  }

  return (
    <Button render={<a href={whatsappHref} target="_blank" rel="noopener noreferrer" />}>
      <span className="sm:hidden">Pedir</span>
      <span className="hidden sm:inline">Pedir por WhatsApp</span>
    </Button>
  )
}
