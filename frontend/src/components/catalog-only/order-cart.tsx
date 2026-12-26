"use client"

import Image from "next/image"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { trackWhatsAppClick } from "@/app/actions"
import { WhatsAppIcon } from "@/components/social-icons"
import { NoImage } from "@/components/no-image"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cart, setOrderPanelOpen, useCart, useOrderPanelOpen, type CartItem } from "@/lib/cart"
import { stockOf } from "@/lib/stock"
import type { Product } from "@/lib/types"
import { buildWhatsAppLink, formatPrice, orderMessage } from "@/lib/whatsapp"

/** Link que abre el modal del producto en el catálogo (lo lee CatalogCarousels). */
export function productHash(productId: string) {
  return `#producto-${productId}`
}

type Line = { item: CartItem; product: Product; available: number }

/** Barra flotante con el resumen del pedido y el panel para enviarlo por WhatsApp. */
export function OrderCart({
  products,
  brandName,
  whatsappNumber,
}: {
  products: Product[]
  brandName: string
  whatsappNumber: string
}) {
  const items = useCart()
  const open = useOrderPanelOpen()

  // Se descartan líneas de productos que ya no están en el catálogo.
  const lines: Line[] = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId)
    return product ? [{ item, product, available: stockOf(product, item.size, item.color) }] : []
  })
  // Solo se piden las líneas con stock, y nunca más unidades de las que hay.
  const orderable = lines
    .filter((line) => line.available > 0)
    .map((line) => ({ ...line, quantity: Math.min(line.item.quantity, line.available) }))
  const units = orderable.reduce((sum, line) => sum + line.quantity, 0)
  const total = orderable.reduce((sum, line) => sum + line.quantity * line.product.price, 0)

  function sendOrder() {
    const base = `${window.location.origin}/catalogo`
    const message = orderMessage(
      brandName,
      orderable.map((line) => ({
        name: line.product.name,
        size: line.item.size,
        color: line.item.color,
        quantity: line.quantity,
        price: line.product.price,
        url: `${base}${productHash(line.product.id)}`,
      })),
    )
    for (const line of orderable) void trackWhatsAppClick(line.product.id)
    window.open(buildWhatsAppLink(whatsappNumber, message), "_blank", "noopener,noreferrer")
  }

  if (lines.length === 0) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOrderPanelOpen(true)}
        className="fixed bottom-5 left-4 right-24 z-50 flex h-14 items-center justify-between gap-3 rounded-full bg-primary px-5 text-primary-foreground shadow-lg transition-transform active:scale-[0.98] sm:right-28 sm:left-auto sm:w-80 sm:bottom-6"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ShoppingBag className="size-5" />
          Ver pedido ({units})
        </span>
        <span className="text-sm font-bold tabular-nums">{formatPrice(total)}</span>
      </button>

      <Dialog open={open && lines.length > 0} onOpenChange={setOrderPanelOpen}>
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
          <DialogHeader className="border-b p-4 pr-12">
            <DialogTitle>Tu pedido</DialogTitle>
            <DialogDescription>Revisa tus prendas y envíanos el pedido por WhatsApp.</DialogDescription>
          </DialogHeader>

          <ul className="min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain">
            {lines.map(({ item, product, available }) => {
              const quantity = Math.min(item.quantity, available)
              return (
                <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3 p-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {product.images[0] ? (
                      <Image src={product.images[0]} alt={product.name} fill sizes="64px" className="object-cover" />
                    ) : (
                      <NoImage />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-medium leading-snug">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Talla {item.size} · {item.color}
                    </p>
                    {available === 0 ? (
                      <p className="text-xs font-semibold text-destructive">Se agotó · no se incluye en el pedido</p>
                    ) : (
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Quitar una unidad de ${product.name}`}
                          onClick={() => cart.setQuantity(item, quantity - 1)}
                        >
                          <Minus />
                        </Button>
                        <span className="w-6 text-center text-sm tabular-nums">{quantity}</span>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Agregar una unidad de ${product.name}`}
                          disabled={quantity >= available}
                          onClick={() => cart.setQuantity(item, quantity + 1)}
                        >
                          <Plus />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Eliminar ${product.name} del pedido`}
                      onClick={() => cart.remove(item)}
                    >
                      <Trash2 />
                    </Button>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatPrice(quantity * product.price)}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="shrink-0 space-y-3 border-t p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">
                Total ({units} {units === 1 ? "prenda" : "prendas"})
              </span>
              <span className="text-lg font-bold tabular-nums">{formatPrice(total)}</span>
            </div>
            <Button
              size="lg"
              className="w-full bg-[#25D366] text-white hover:bg-[#1ebe5a]"
              disabled={orderable.length === 0}
              onClick={sendOrder}
            >
              <WhatsAppIcon className="size-5" />
              Pedir por WhatsApp
            </Button>
            <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={() => cart.clear()}>
              Vaciar pedido
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
