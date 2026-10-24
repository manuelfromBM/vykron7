export type ProductCategory = "pantalones" | "chaquetas" | "gorras" | "camisetas"

export type ProductTag = "Nuevo" | "Últimas unidades" | "Oferta"

export type Product = {
  id: string
  name: string
  category: ProductCategory
  price: number
  compareAtPrice?: number
  tags?: ProductTag[]
  sizes: string[]
  colors: string[]
  images: string[]
  description: string
  materials: string
}

export const categoryLabels: Record<ProductCategory, string> = {
  pantalones: "Pantalones",
  chaquetas: "Chaquetas",
  gorras: "Gorras",
  camisetas: "Camisetas",
}

export const categoryOrder: ProductCategory[] = ["pantalones", "chaquetas", "gorras", "camisetas"]

export const products: Product[] = [
  {
    id: "pantalon-cargo-verde",
    name: "Pantalón Cargo Verde Olivo",
    category: "pantalones",
    price: 22990,
    tags: ["Últimas unidades"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Verde olivo", "Beige"],
    images: [
      "https://picsum.photos/seed/pantalon-cargo-verde-1/640/800",
      "https://picsum.photos/seed/pantalon-cargo-verde-2/640/800",
    ],
    description: "Pantalón cargo con bolsillos laterales, tela resistente y calce relajado.",
    materials: "Twill de algodón con elastano, 98/2.",
  },
  {
    id: "pantalon-jogger-negro",
    name: "Pantalón Jogger Negro",
    category: "pantalones",
    price: 19990,
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Negro", "Gris melange"],
    images: [
      "https://picsum.photos/seed/pantalon-jogger-negro-1/640/800",
      "https://picsum.photos/seed/pantalon-jogger-negro-2/640/800",
    ],
    description: "Jogger de felpa con puño ajustado, cómodo para el día a día.",
    materials: "Felpa perchada 320 gsm.",
  },
  {
    id: "pantalon-baggy-denim",
    name: "Pantalón Baggy Denim",
    category: "pantalones",
    price: 26990,
    tags: ["Nuevo"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Azul lavado", "Negro"],
    images: [
      "https://picsum.photos/seed/pantalon-baggy-denim-1/640/800",
      "https://picsum.photos/seed/pantalon-baggy-denim-2/640/800",
    ],
    description: "Jeans de calce ancho y tiro medio, el clásico del streetwear.",
    materials: "100% algodón denim 12 oz.",
  },
  {
    id: "pantalon-parachute-gris",
    name: "Pantalón Parachute Gris",
    category: "pantalones",
    price: 21990,
    compareAtPrice: 27990,
    tags: ["Oferta"],
    sizes: ["S", "M", "L"],
    colors: ["Gris plomo", "Negro"],
    images: [
      "https://picsum.photos/seed/pantalon-parachute-gris-1/640/800",
      "https://picsum.photos/seed/pantalon-parachute-gris-2/640/800",
    ],
    description: "Pantalón parachute liviano con cordón ajustable en la basta.",
    materials: "Nylon taslan 100%.",
  },
  {
    id: "chaqueta-bomber-negra",
    name: "Chaqueta Bomber Negra",
    category: "chaquetas",
    price: 34990,
    tags: ["Nuevo"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Negro", "Verde militar"],
    images: [
      "https://picsum.photos/seed/chaqueta-bomber-negra-1/640/800",
      "https://picsum.photos/seed/chaqueta-bomber-negra-2/640/800",
    ],
    description: "Bomber clásica con puños acanalados y bolsillo utilitario en la manga.",
    materials: "Exterior nylon, forro satinado.",
  },
  {
    id: "chaqueta-puffer-negra",
    name: "Chaqueta Puffer Negra",
    category: "chaquetas",
    price: 44990,
    compareAtPrice: 52990,
    tags: ["Oferta"],
    sizes: ["S", "M", "L"],
    colors: ["Negro"],
    images: [
      "https://picsum.photos/seed/chaqueta-puffer-negra-1/640/800",
      "https://picsum.photos/seed/chaqueta-puffer-negra-2/640/800",
    ],
    description: "Chaqueta acolchada tipo puffer, abrigo ideal para el invierno sin perder estilo.",
    materials: "Relleno sintético térmico, exterior repelente al agua.",
  },
  {
    id: "chaqueta-denim-oversize",
    name: "Chaqueta Denim Oversize",
    category: "chaquetas",
    price: 32990,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Azul lavado", "Negro"],
    images: [
      "https://picsum.photos/seed/chaqueta-denim-oversize-1/640/800",
      "https://picsum.photos/seed/chaqueta-denim-oversize-2/640/800",
    ],
    description: "Chaqueta de mezclilla de calce amplio con botones metálicos.",
    materials: "100% algodón denim 13 oz.",
  },
  {
    id: "chaqueta-cortavientos",
    name: "Chaqueta Cortavientos Verde",
    category: "chaquetas",
    price: 29990,
    tags: ["Últimas unidades"],
    sizes: ["M", "L", "XL"],
    colors: ["Verde", "Negro"],
    images: [
      "https://picsum.photos/seed/chaqueta-cortavientos-1/640/800",
      "https://picsum.photos/seed/chaqueta-cortavientos-2/640/800",
    ],
    description: "Cortavientos con capucha guardable, liviana y resistente al agua.",
    materials: "Poliéster ripstop con recubrimiento DWR.",
  },
  {
    id: "gorra-snapback-negra",
    name: "Gorra Snapback Negra",
    category: "gorras",
    price: 12990,
    tags: ["Nuevo"],
    sizes: ["Única"],
    colors: ["Negro", "Gris"],
    images: [
      "https://picsum.photos/seed/gorra-snapback-negra-1/640/800",
      "https://picsum.photos/seed/gorra-snapback-negra-2/640/800",
    ],
    description: "Snapback de visera plana con logo bordado al frente.",
    materials: "Acrílico/lana, cierre ajustable.",
  },
  {
    id: "gorra-dad-hat-verde",
    name: "Gorra Dad Hat Verde",
    category: "gorras",
    price: 10990,
    sizes: ["Única"],
    colors: ["Verde", "Beige", "Negro"],
    images: [
      "https://picsum.photos/seed/gorra-dad-hat-verde-1/640/800",
      "https://picsum.photos/seed/gorra-dad-hat-verde-2/640/800",
    ],
    description: "Gorra de visera curva y calce relajado, ideal para el día a día.",
    materials: "100% algodón twill.",
  },
  {
    id: "gorra-trucker-gris",
    name: "Gorra Trucker Gris",
    category: "gorras",
    price: 9990,
    compareAtPrice: 12990,
    tags: ["Oferta"],
    sizes: ["Única"],
    colors: ["Gris/negro"],
    images: [
      "https://picsum.photos/seed/gorra-trucker-gris-1/640/800",
      "https://picsum.photos/seed/gorra-trucker-gris-2/640/800",
    ],
    description: "Trucker con malla trasera respirable y frente estructurado.",
    materials: "Poliéster y malla de nylon.",
  },
  {
    id: "gorro-beanie-negro",
    name: "Gorro Beanie Negro",
    category: "gorras",
    price: 7990,
    tags: ["Últimas unidades"],
    sizes: ["Única"],
    colors: ["Negro", "Gris", "Verde"],
    images: [
      "https://picsum.photos/seed/gorro-beanie-negro-1/640/800",
      "https://picsum.photos/seed/gorro-beanie-negro-2/640/800",
    ],
    description: "Beanie tejido abrigador y liviano para combinar con todo.",
    materials: "70% lana, 30% acrílico.",
  },
  {
    id: "camiseta-oversize-negra",
    name: "Camiseta Oversize Negra",
    category: "camisetas",
    price: 14990,
    tags: ["Nuevo"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Negro", "Blanco"],
    images: [
      "https://picsum.photos/seed/camiseta-oversize-negra-1/640/800",
      "https://picsum.photos/seed/camiseta-oversize-negra-2/640/800",
    ],
    description: "Camiseta oversize de algodón pesado, ideal para looks urbanos.",
    materials: "100% algodón peinado 240 gsm.",
  },
  {
    id: "camiseta-grafica-blanca",
    name: "Camiseta Gráfica Blanca",
    category: "camisetas",
    price: 12990,
    compareAtPrice: 16990,
    tags: ["Oferta"],
    sizes: ["XS", "S", "M", "L"],
    colors: ["Blanco"],
    images: [
      "https://picsum.photos/seed/camiseta-grafica-blanca-1/640/800",
      "https://picsum.photos/seed/camiseta-grafica-blanca-2/640/800",
    ],
    description: "Camiseta con estampado gráfico en la espalda, algodón suave.",
    materials: "100% algodón 220 gsm, serigrafía.",
  },
  {
    id: "camiseta-boxy-gris",
    name: "Camiseta Boxy Gris Plomo",
    category: "camisetas",
    price: 13990,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Gris plomo", "Negro"],
    images: [
      "https://picsum.photos/seed/camiseta-boxy-gris-1/640/800",
      "https://picsum.photos/seed/camiseta-boxy-gris-2/640/800",
    ],
    description: "Corte boxy de hombros caídos y largo corto.",
    materials: "100% algodón 230 gsm.",
  },
  {
    id: "camiseta-logo-verde",
    name: "Camiseta Logo Verde",
    category: "camisetas",
    price: 15990,
    tags: ["Últimas unidades"],
    sizes: ["S", "M", "L"],
    colors: ["Verde", "Negro"],
    images: [
      "https://picsum.photos/seed/camiseta-logo-verde-1/640/800",
      "https://picsum.photos/seed/camiseta-logo-verde-2/640/800",
    ],
    description: "Camiseta con logo de la marca bordado en el pecho.",
    materials: "100% algodón orgánico 240 gsm.",
  },
]

export const priceRanges = [
  { id: "all", label: "Todos los precios", min: 0, max: Infinity },
  { id: "under-15k", label: "Hasta $15.000", min: 0, max: 15000 },
  { id: "15k-30k", label: "$15.000 - $30.000", min: 15000, max: 30000 },
  { id: "over-30k", label: "Más de $30.000", min: 30000, max: Infinity },
] as const
