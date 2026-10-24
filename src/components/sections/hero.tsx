import Image from "next/image"
import { Button } from "@/components/ui/button"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import { siteConfig } from "@/lib/site-config"

export function Hero() {
  const href = buildWhatsAppLink(`Hola! Quiero pedir ropa de ${siteConfig.brandName}.`)

  return (
    <section className="relative overflow-hidden bg-black text-white">
      <Image
        src="https://picsum.photos/seed/lumen-hero/1600/1000"
        alt={`Look destacado de ${siteConfig.brandName}`}
        fill
        priority
        className="absolute inset-0 object-cover opacity-50"
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-24 sm:px-6 sm:py-32">
        <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-medium uppercase tracking-wide text-primary ring-1 ring-primary/50">
          {siteConfig.location}
        </span>
        <h1 className="max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
          {siteConfig.tagline}
        </h1>
        <p className="max-w-lg text-base text-white/80 sm:text-lg">
          {siteConfig.description}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" render={<a href="#catalogo" />}>
            Ver colección
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            render={<a href={href} target="_blank" rel="noopener noreferrer" />}
          >
            Pedir por WhatsApp
          </Button>
        </div>
      </div>
    </section>
  )
}
