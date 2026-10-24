import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import { siteConfig } from "@/lib/site-config"

const navLinks = [
  { href: "#catalogo", label: "Catálogo" },
  { href: "#como-comprar", label: "Cómo comprar" },
  { href: "#guia-tallas", label: "Tallas" },
  { href: "#preguntas-frecuentes", label: "FAQ" },
  { href: "#nosotros", label: "Nosotros" },
]

export function SiteHeader() {
  const href = buildWhatsAppLink(`Hola! Quiero ver la colección de ${siteConfig.brandName}.`)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="#" className="flex items-center gap-2 font-heading text-lg font-semibold">
          <Image
            src="/vykron7.jpeg"
            alt=""
            width={36}
            height={36}
            preload
            className="size-9 rounded-full object-cover"
          />
          {siteConfig.brandName}
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-primary">
              {link.label}
            </a>
          ))}
        </nav>
        <Button render={<a href={href} target="_blank" rel="noopener noreferrer" />}>
          Pedir por WhatsApp
        </Button>
      </div>
    </header>
  )
}
