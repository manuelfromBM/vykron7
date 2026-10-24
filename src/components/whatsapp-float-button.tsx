import { WhatsAppIcon } from "@/components/social-icons"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import { siteConfig } from "@/lib/site-config"

export function WhatsAppFloatButton() {
  const href = buildWhatsAppLink(
    `Hola! Quiero hacer una consulta sobre ${siteConfig.brandName}.`
  )

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110 active:scale-95"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
