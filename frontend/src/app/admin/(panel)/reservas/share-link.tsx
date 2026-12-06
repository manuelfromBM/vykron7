"use client"

import { useState } from "react"
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { buildWhatsAppLink } from "@/lib/whatsapp"

/** Link público de la reserva. La URL completa se arma en el navegador con el dominio actual. */
export function ShareLink({ path, customerName, phone }: { path: string; customerName: string; phone: string }) {
  const [copied, setCopied] = useState(false)
  const url = () => `${window.location.origin}${path}`

  async function copy() {
    await navigator.clipboard.writeText(url())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function sendWhatsApp() {
    const message = `Hola ${customerName}! Aquí puedes ver el detalle de tu reserva: ${url()}`
    window.open(buildWhatsAppLink(phone, message), "_blank", "noopener,noreferrer")
  }

  return (
    <div className="flex flex-col gap-3">
      <code className="block truncate rounded-lg bg-muted px-3 py-2 text-xs">{path}</code>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={copy}>
          {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
          {copied ? "Copiado" : "Copiar link"}
        </Button>
        {phone && (
          <Button type="button" variant="outline" size="sm" onClick={sendWhatsApp}>
            <MessageCircle data-icon="inline-start" />
            Enviar por WhatsApp
          </Button>
        )}
        <Button variant="ghost" size="sm" render={<a href={path} target="_blank" rel="noopener noreferrer" />}>
          <ExternalLink data-icon="inline-start" />
          Ver como cliente
        </Button>
      </div>
    </div>
  )
}
