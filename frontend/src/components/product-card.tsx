import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { totalStock } from "@/lib/stock"
import type { Product, ProductTag } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

const tagVariant: Record<ProductTag, "default" | "secondary" | "destructive"> = {
  Nuevo: "default",
  "Últimas unidades": "destructive",
  Oferta: "secondary",
}

export function ProductCard({
  product,
  onSelect,
}: {
  product: Product
  onSelect: (product: Product) => void
}) {
  const soldOut = totalStock(product) === 0
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative block aspect-[4/5] w-full overflow-hidden"
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={`object-cover transition-transform duration-300 group-hover:scale-105 ${soldOut ? "opacity-60 grayscale" : ""}`}
        />
        {(soldOut || product.tags.length > 0) && (
          <div className="absolute left-2 top-2 flex flex-wrap gap-1">
            {soldOut && <Badge variant="outline" className="bg-background/90">Agotado</Badge>}
            {product.tags.map((tag) => (
              <Badge key={tag} variant={tagVariant[tag]}>
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </button>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left text-sm font-medium leading-snug hover:underline"
        >
          {product.name}
        </button>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-semibold">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <Button size="sm" variant="outline" className="mt-auto" onClick={() => onSelect(product)}>
          Ver detalle
        </Button>
      </div>
    </div>
  )
}
