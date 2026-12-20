import type { ProductCategory } from "@/lib/types"

export const categoryLabels: Record<ProductCategory, string> = {
  pantalones: "Pantalones",
  chaquetas: "Chaquetas",
  gorras: "Gorras",
  camisetas: "Camisetas",
  bermudas: "Bermudas",
  zapatillas: "Zapatillas",
}

export const categoryOrder: ProductCategory[] = ["pantalones", "chaquetas", "gorras", "camisetas", "bermudas", "zapatillas"]

export const priceRanges = [
  { id: "all", label: "Todos los precios", min: 0, max: Infinity },
  { id: "under-15k", label: "Hasta $15.000", min: 0, max: 15000 },
  { id: "15k-30k", label: "$15.000 - $30.000", min: 15000, max: 30000 },
  { id: "over-30k", label: "Más de $30.000", min: 30000, max: Infinity },
] as const
