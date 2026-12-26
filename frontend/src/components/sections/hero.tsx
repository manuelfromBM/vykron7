import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { buildWhatsAppLink, formatPrice } from "@/lib/whatsapp"
import { totalStock } from "@/lib/stock"
import type { Product, SiteSettings } from "@/lib/types"

/** Inclinación y desplazamiento de cada foto del abanico (izquierda, centro, derecha). */
const CARD_STYLES = [
  "-rotate-6 translate-y-6",
  "z-10 -translate-y-2 scale-110",
  "rotate-6 translate-y-6",
]

/** Hasta 3 productos con foto y stock, priorizando los marcados como "Nuevo". */
function pickFeatured(products: Product[]): Product[] {
  const available = products.filter((product) => product.images.length > 0 && totalStock(product) > 0)
  const fresh = available.filter((product) => product.tags.includes("Nuevo"))
  return [...fresh, ...available.filter((product) => !fresh.includes(product))].slice(0, 3)
}

/** El último carácter de la marca va en rojo cuando es un número (ej. "Vykron7"). */
function splitBrand(name: string): [string, string] {
  return /\d$/.test(name) ? [name.slice(0, -1), name.slice(-1)] : [name, ""]
}

export function Hero({ site, products }: { site: SiteSettings; products: Product[] }) {
  const href = buildWhatsAppLink(site.whatsappNumber, `Hola! Quiero pedir ropa de ${site.brandName}.`)
  const featured = pickFeatured(products)
  const [brandBase, brandAccent] = splitBrand(site.brandName)

  return (
    <section className="relative overflow-hidden bg-background">
      {/* Resplandor rojo detrás de las fotos */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[70vw] max-w-[900px] max-h-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 md:pt-12 md:pb-16">
        <div className="flex items-center justify-between gap-4 text-[11px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
          <span>{site.location}</span>
          <span className="hidden text-primary sm:inline">Nueva colección</span>
        </div>

        {/* Nombre gigante: las fotos se montan sobre la parte baja de las letras */}
        <p
          className="mt-4 select-none text-center font-heading text-[clamp(5.5rem,27vw,21rem)] leading-[0.8] tracking-tight uppercase"
          aria-hidden
        >
          {brandBase}
          <span className="text-primary">{brandAccent}</span>
        </p>

        {featured.length > 0 && (
          <div className="relative -mt-[9vw] flex justify-center gap-3 sm:-mt-24 sm:gap-6 md:-mt-28">
            {featured.map((product, index) => (
              <a
                key={product.id}
                href="#catalogo"
                className={`group relative w-[30%] max-w-56 shrink-0 transition duration-300 hover:z-20 hover:rotate-0 hover:-translate-y-3 ${CARD_STYLES[index]}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted shadow-2xl shadow-black/60 ring-1 ring-white/10">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    priority={index === 1}
                    sizes="(min-width: 640px) 224px, 30vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-8 sm:p-3 sm:pt-10">
                    <span className="block truncate text-[11px] font-medium text-white/90 sm:text-xs">{product.name}</span>
                    <span className="block text-xs font-semibold text-white sm:text-sm">{formatPrice(product.price)}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        <div className="mt-14 flex flex-col gap-6 border-t border-border pt-8 sm:mt-20 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h1 className="text-3xl leading-none sm:text-4xl">{site.tagline}</h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">{site.description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button size="lg" render={<a href="#catalogo" />}>
              Ver colección
              <ArrowRight aria-hidden />
            </Button>
            <Button size="lg" variant="outline" render={<a href={href} target="_blank" rel="noopener noreferrer" />}>
              Pedir por WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
