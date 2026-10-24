import { Mail, MessageCircle } from "lucide-react"
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/social-icons"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import { siteConfig } from "@/lib/site-config"

const currentYear = new Date().getFullYear()

export function Footer() {
  const whatsappHref = buildWhatsAppLink(`Hola! Tengo una consulta sobre ${siteConfig.brandName}.`)

  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:grid-cols-3">
        <div>
          <h3 className="mb-2 font-heading text-lg font-semibold">{siteConfig.brandName}</h3>
          <p className="text-sm text-muted-foreground">{siteConfig.location}</p>
          <p className="text-sm text-muted-foreground">{siteConfig.attentionHours}</p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-medium text-primary">Contacto</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-2 hover:text-primary">
                <Mail className="size-4" /> {siteConfig.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-medium text-primary">Redes sociales</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                <InstagramIcon className="size-4" /> Instagram
              </a>
            </li>
            <li>
              <a href={siteConfig.facebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                <FacebookIcon className="size-4" /> Facebook
              </a>
            </li>
            <li>
              <a href={siteConfig.tiktokUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                <TikTokIcon className="size-4" /> TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
        © {currentYear} {siteConfig.brandName}. Todos los derechos reservados.
      </div>
    </footer>
  )
}
