import type { Product } from "@/lib/types"

/** Hasta cuántas unidades la tienda muestra el aviso "Quedan N". */
export const LOW_STOCK_THRESHOLD = 3

/** Unidades de una talla y color; 0 si la combinación no existe. */
export function stockOf(product: Product, size: string, color: string): number {
  return (product.stock ?? []).find((item) => item.size === size && item.color === color)?.quantity ?? 0
}

export function totalStock(product: Product): number {
  return (product.stock ?? []).reduce((sum, item) => sum + item.quantity, 0)
}
