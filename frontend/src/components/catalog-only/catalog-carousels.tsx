"use client"

import { useMemo, useRef, useSyncExternalStore } from "react"
import { ProductCarousel } from "@/components/product-carousel"
import { ProductModal, type AddToCartSelection } from "@/components/product-modal"
import { OrderCart, productHash } from "@/components/catalog-only/order-cart"
import { cart } from "@/lib/cart"
import { categoryLabels, categoryOrder } from "@/lib/products"
import type { Product } from "@/lib/types"

/** Rebajado = marcado como "Oferta" o con precio anterior mayor al actual. */
function isOffer(product: Product) {
  return product.tags.includes("Oferta") || (product.compareAtPrice !== null && product.compareAtPrice > product.price)
}

// El producto abierto vive en el hash (#producto-<id>): así el link del mensaje de WhatsApp abre su detalle
// y el botón "atrás" del celular cierra el modal.
const PRODUCT_HASH_PREFIX = productHash("")

function subscribeToHash(listener: () => void) {
  window.addEventListener("hashchange", listener)
  return () => window.removeEventListener("hashchange", listener)
}

function useHash() {
  return useSyncExternalStore(subscribeToHash, () => window.location.hash, () => "")
}

export function CatalogCarousels({
  products,
  bestSellers,
  brandName,
  whatsappNumber,
}: {
  products: Product[]
  bestSellers: Product[]
  brandName: string
  whatsappNumber: string
}) {
  const hash = useHash()
  // true si el modal se abrió desde la página (hay una entrada de historial propia que deshacer al cerrar).
  const openedHere = useRef(false)

  const selectedId = hash.startsWith(PRODUCT_HASH_PREFIX) ? decodeURIComponent(hash.slice(PRODUCT_HASH_PREFIX.length)) : null
  const selected = products.find((product) => product.id === selectedId) ?? null

  const offers = useMemo(() => products.filter(isOffer), [products])
  const groups = useMemo(
    () =>
      categoryOrder
        .map((category) => ({ category, items: products.filter((product) => product.category === category) }))
        .filter((group) => group.items.length > 0),
    [products],
  )

  function openProduct(product: Product) {
    openedHere.current = true
    window.location.hash = productHash(product.id)
  }

  function closeProduct() {
    if (openedHere.current) {
      openedHere.current = false
      window.history.back()
    } else {
      // Se entró directo desde un link: se limpia el hash sin salir de la página.
      window.history.replaceState(null, "", window.location.pathname + window.location.search)
      window.dispatchEvent(new HashChangeEvent("hashchange"))
    }
  }

  function addToCart({ product, size, color, available }: AddToCartSelection) {
    cart.add({ productId: product.id, size, color, quantity: 1 }, available)
    closeProduct()
  }

  if (products.length === 0) {
    return <p className="py-16 text-center text-muted-foreground">Pronto subiremos nuevas prendas. ¡Escríbenos!</p>
  }

  return (
    <>
      <div className="flex flex-col gap-12">
        {offers.length > 0 && (
          <ProductCarousel id="ofertas" title="Ofertas" products={offers} onSelect={openProduct} />
        )}
        {bestSellers.length > 0 && (
          <ProductCarousel id="mas-vendidos" title="Más vendidos" products={bestSellers} onSelect={openProduct} />
        )}
        {groups.map((group) => (
          <ProductCarousel
            key={group.category}
            id={group.category}
            title={categoryLabels[group.category]}
            products={group.items}
            onSelect={openProduct}
          />
        ))}
      </div>
      <ProductModal
        product={selected}
        whatsappNumber={whatsappNumber}
        onOpenChange={(open) => !open && closeProduct()}
        onAddToCart={addToCart}
      />
      <OrderCart products={products} brandName={brandName} whatsappNumber={whatsappNumber} />
    </>
  )
}
