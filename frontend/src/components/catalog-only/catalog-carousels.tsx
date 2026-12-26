"use client"

import { useMemo, useState } from "react"
import { ProductCarousel } from "@/components/product-carousel"
import { ProductModal } from "@/components/product-modal"
import { categoryLabels, categoryOrder } from "@/lib/products"
import type { Product } from "@/lib/types"

/** Rebajado = marcado como "Oferta" o con precio anterior mayor al actual. */
function isOffer(product: Product) {
  return product.tags.includes("Oferta") || (product.compareAtPrice !== null && product.compareAtPrice > product.price)
}

export function CatalogCarousels({
  products,
  bestSellers,
  whatsappNumber,
}: {
  products: Product[]
  bestSellers: Product[]
  whatsappNumber: string
}) {
  const [selected, setSelected] = useState<Product | null>(null)

  const offers = useMemo(() => products.filter(isOffer), [products])
  const groups = useMemo(
    () =>
      categoryOrder
        .map((category) => ({ category, items: products.filter((product) => product.category === category) }))
        .filter((group) => group.items.length > 0),
    [products],
  )

  if (products.length === 0) {
    return <p className="py-16 text-center text-muted-foreground">Pronto subiremos nuevas prendas. ¡Escríbenos!</p>
  }

  return (
    <>
      <div className="flex flex-col gap-12">
        {offers.length > 0 && (
          <ProductCarousel id="ofertas" title="Ofertas" products={offers} onSelect={setSelected} />
        )}
        {bestSellers.length > 0 && (
          <ProductCarousel id="mas-vendidos" title="Más vendidos" products={bestSellers} onSelect={setSelected} />
        )}
        {groups.map((group) => (
          <ProductCarousel
            key={group.category}
            id={group.category}
            title={categoryLabels[group.category]}
            products={group.items}
            onSelect={setSelected}
          />
        ))}
      </div>
      <ProductModal
        product={selected}
        whatsappNumber={whatsappNumber}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </>
  )
}
