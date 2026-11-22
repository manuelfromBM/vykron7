import Image from "next/image"
import type { SiteSettings } from "@/lib/types"

export function AboutBrand({ site }: { site: SiteSettings }) {
  return (
    <section id="nosotros" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl ring-1 ring-primary/30">
          <Image
            src="/vykron7.jpeg"
            alt={`Logo de ${site.brandName}`}
            fill
            sizes="(min-width: 1024px) 28rem, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <h2 className="mb-4 text-2xl font-semibold text-primary sm:text-3xl">Sobre {site.brandName}</h2>
          <p className="mb-4 text-muted-foreground">
            Nacimos como un proyecto pequeño vendiendo por redes sociales y hoy seguimos haciendo lo
            mismo: elegir cada prenda con cariño y atender a cada persona como si fuera la primera
            venta. Creemos en la ropa cómoda, de buena calidad y a precios justos.
          </p>
          <p className="text-muted-foreground">
            Cada pedido se confirma directo contigo, sin letras chicas ni pasos de más. Así construimos
            una comunidad que vuelve a comprar y nos recomienda.
          </p>
        </div>
      </div>
    </section>
  )
}
