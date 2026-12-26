import Image from "next/image"
import Link from "next/link"
import { OrderNavButton } from "@/components/catalog-only/order-nav-button"
import { MobileMenu, type NavLink } from "@/components/mobile-menu"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { SiteSettings } from "@/lib/types"

const navLinks: NavLink[] = [
  { href: "#catalogo", label: "Catálogo" },
  { href: "#como-comprar", label: "Cómo comprar" },
  { href: "#pasarela", label: "Clientes" },
  { href: "#redes", label: "Redes" },
  { href: "#preguntas-frecuentes", label: "FAQ" },
  { href: "#nosotros", label: "Nosotros" },
]

export function SiteHeader({ site }: { site: SiteSettings }) {
  const href = buildWhatsAppLink(site.whatsappNumber, `Hola! Quiero ver la colección de ${site.brandName}.`)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Link href="#" className="flex min-w-0 items-center gap-2 font-heading text-lg font-semibold">
          <Image
            src="/vykron7.jpeg"
            alt=""
            width={36}
            height={36}
            preload
            className="size-9 rounded-full object-cover"
          />
          {site.brandName}
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-primary">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <OrderNavButton whatsappHref={href} />
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  )
}
