"use client"

import { useState } from "react"
import Image from "next/image"
import { NoImage } from "@/components/no-image"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { trackWhatsAppClick } from "@/app/actions"
import { CircleCheck, CircleX, Flame, ShoppingBag } from "lucide-react"
import { ProductStatusBadges, SoldOutBand } from "@/components/product-status-badges"
import { LOW_STOCK_THRESHOLD, stockOf, totalStock } from "@/lib/stock"
import type { Product } from "@/lib/types"
import { buildWhatsAppLink, formatPrice, productInquiryMessage } from "@/lib/whatsapp"

/** Variante elegida en el modal para sumarla al pedido; `available` es su stock. */
export type AddToCartSelection = { product: Product; size: string; color: string; available: number }

export function ProductModal({
  product,
  whatsappNumber,
  onOpenChange,
  onAddToCart,
}: {
  product: Product | null
  whatsappNumber: string
  onOpenChange: (open: boolean) => void
  /** Si se pasa, el modal muestra "Agregar al pedido" (catálogo con carrito). */
  onAddToCart?: (selection: AddToCartSelection) => void
}) {
  return (
    <Dialog open={!!product} onOpenChange={onOpenChange}>
      {/* El modal no scrollea: scrollea el contenido y el botón de WhatsApp queda siempre visible abajo. */}
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        {product && (
          <ProductModalBody
            key={product.id}
            product={product}
            whatsappNumber={whatsappNumber}
            onAddToCart={onAddToCart}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ProductModalBody({
  product,
  whatsappNumber,
  onAddToCart,
}: {
  product: Product
  whatsappNumber: string
  onAddToCart?: (selection: AddToCartSelection) => void
}) {
  const [activeImage, setActiveImage] = useState(0)
  // Parte en la primera variante con stock, para no abrir el modal en una agotada.
  const firstAvailable = (product.stock ?? []).find((item) => item.quantity > 0)
  const [size, setSize] = useState(firstAvailable?.size ?? product.sizes[0])
  const [color, setColor] = useState(firstAvailable?.color ?? product.colors[0])
  const available = stockOf(product, size, color)
  const soldOut = totalStock(product) === 0

  const whatsappHref = buildWhatsAppLink(
    whatsappNumber,
    productInquiryMessage({
      name: product.name,
      price: product.price,
      size,
      color,
    })
  )

  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 sm:space-y-4">
        <DialogHeader className="pr-8">
          <DialogTitle className="leading-tight">{product.name}</DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>

        <div className="relative aspect-[4/5] max-h-[45dvh] w-full shrink-0 overflow-hidden rounded-lg sm:max-h-[60dvh]">
          {product.images[activeImage] ? (
            <Image
              src={product.images[activeImage]}
              alt={product.name}
              fill
              sizes="(min-width: 640px) 32rem, 100vw"
              className={`object-cover ${soldOut ? "opacity-60 grayscale" : ""}`}
            />
          ) : (
            <NoImage />
          )}
          <ProductStatusBadges product={product} />
          {soldOut && <SoldOutBand />}
        </div>

        {product.images.length > 1 && (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(index)}
                className={`relative size-12 shrink-0 sm:size-14 overflow-hidden rounded-md ring-1 ${
                  index === activeImage ? "ring-2 ring-primary" : "ring-foreground/10"
                }`}
              >
                <Image src={image} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{product.materials}</p>

        <div className="space-y-2">
          <p className="text-sm font-medium">
            Talla{" "}
            {/* La guía de tallas solo está en el home; el catálogo con carrito no la tiene. */}
            {!onAddToCart && (
              <a href="#guia-tallas" className="text-xs font-normal text-muted-foreground underline">
                ver guía de tallas
              </a>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`min-h-9 min-w-10 rounded-md border px-3 py-1 text-sm transition-colors ${
                  s === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input hover:bg-muted"
                } ${stockOf(product, s, color) === 0 ? "line-through opacity-60" : ""}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Color</p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`min-h-9 rounded-md border px-3 py-1 text-sm transition-colors ${
                  c === color
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input hover:bg-muted"
                } ${stockOf(product, size, c) === 0 ? "line-through opacity-60" : ""}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div role="status">
          {available === 0 ? (
            <p className="flex items-start gap-2 rounded-lg border border-neutral-300 bg-neutral-100 px-3 py-2.5 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
              <CircleX className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong className="font-bold uppercase tracking-wide">Agotado</strong> en {size} / {color}.
                Escríbenos y te avisamos cuando vuelva.
              </span>
            </p>
          ) : available <= LOW_STOCK_THRESHOLD ? (
            <p className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2.5 text-sm font-bold text-white shadow-md">
              <Flame className="size-4 shrink-0 motion-safe:animate-pulse" />
              {available === 1 ? "¡Queda solo 1 unidad en esta talla y color!" : `¡Quedan solo ${available} unidades en esta talla y color!`}
            </p>
          ) : (
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CircleCheck className="size-4 shrink-0" />
              Disponible
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 border-t p-4">
        {onAddToCart && (
          <Button
            size="lg"
            className="w-full"
            disabled={available === 0}
            onClick={() => onAddToCart({ product, size, color, available })}
          >
            <ShoppingBag />
            {available === 0 ? "Agotado en esta talla y color" : "Agregar al pedido"}
          </Button>
        )}
        <Button
          size="lg"
          variant={onAddToCart ? "outline" : "default"}
          className={onAddToCart ? "w-full" : "w-full bg-[#25D366] text-white hover:bg-[#1ebe5a]"}
          render={<a href={whatsappHref} target="_blank" rel="noopener noreferrer" />}
          onClick={() => void trackWhatsAppClick(product.id)}
        >
          {onAddToCart ? "Consultar solo este producto" : "Consultar por WhatsApp"}
        </Button>
      </div>
    </>
  )
}
