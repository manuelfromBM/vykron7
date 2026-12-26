"use client"

import { useMemo, useState } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { ProductCarousel } from "@/components/product-carousel"
import { ProductModal, type AddToCartSelection } from "@/components/product-modal"
import { OrderCart } from "@/components/catalog-only/order-cart"
import { cart } from "@/lib/cart"
import { categoryLabels, categoryOrder, priceRanges } from "@/lib/products"
import type { Product } from "@/lib/types"

export function Catalog({
  products,
  brandName,
  whatsappNumber,
}: {
  products: Product[]
  brandName: string
  whatsappNumber: string
}) {
  const allSizes = useMemo(() => Array.from(new Set(products.flatMap((p) => p.sizes))).sort(), [products])
  const [size, setSize] = useState<string>("all")
  const [priceRangeId, setPriceRangeId] = useState<string>(priceRanges[0].id)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const priceRange = priceRanges.find((r) => r.id === priceRangeId) ?? priceRanges[0]

  const groups = useMemo(() => {
    const filtered = products.filter((product) => {
      if (size !== "all" && !product.sizes.includes(size)) return false
      if (product.price < priceRange.min || product.price > priceRange.max) return false
      return true
    })
    return categoryOrder
      .map((category) => ({
        category,
        items: filtered.filter((product) => product.category === category),
      }))
      .filter((group) => group.items.length > 0)
  }, [products, size, priceRange])

  function addToCart({ product, size, color, available }: AddToCartSelection) {
    cart.add({ productId: product.id, size, color, quantity: 1 }, available)
    setSelectedProduct(null)
  }

  const hasFilters = size !== "all" || priceRangeId !== priceRanges[0].id

  return (
    <section id="catalogo" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-primary sm:text-3xl">Catálogo</h2>
        <p className="text-muted-foreground">
          Explora cada categoría, filtra por talla o precio y escríbenos por WhatsApp para confirmar tu compra.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <Select value={size} onValueChange={(value) => setSize(value ?? "all")}>
          <SelectTrigger>
            <SelectValue placeholder="Talla" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las tallas</SelectItem>
            {allSizes.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={priceRangeId}
          onValueChange={(value) => setPriceRangeId(value ?? priceRanges[0].id)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Precio" />
          </SelectTrigger>
          <SelectContent>
            {priceRanges.map((range) => (
              <SelectItem key={range.id} value={range.id}>
                {range.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSize("all")
              setPriceRangeId(priceRanges[0].id)
            }}
          >
            Limpiar filtros
          </Button>
        )}
      </div>

      {groups.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          No encontramos productos con esos filtros. Prueba otra combinación.
        </p>
      ) : (
        <div className="flex flex-col gap-12">
          {groups.map((group) => (
            <ProductCarousel
              key={group.category}
              title={categoryLabels[group.category]}
              products={group.items}
              onSelect={setSelectedProduct}
            />
          ))}
        </div>
      )}

      <ProductModal
        product={selectedProduct}
        whatsappNumber={whatsappNumber}
        onOpenChange={(open) => !open && setSelectedProduct(null)}
        onAddToCart={addToCart}
      />
      <OrderCart products={products} brandName={brandName} whatsappNumber={whatsappNumber} />
    </section>
  )
}
