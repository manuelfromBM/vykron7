"use client"

import { WhatsAppIcon } from "@/components/social-icons"
import { trackWhatsAppClick } from "@/app/actions"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { SiteSettings } from "@/lib/types"

export function WhatsAppFloatButton({ site }: { site: SiteSettings }) {
  const href = buildWhatsAppLink(
    site.whatsappNumber,
    `Hola! Quiero hacer una consulta sobre ${site.brandName}.`
  )

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      onClick={() => void trackWhatsAppClick(null)}
      className="flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110 active:scale-95"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
