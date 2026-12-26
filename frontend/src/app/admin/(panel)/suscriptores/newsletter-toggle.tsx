"use client"

import { useOptimistic, useTransition } from "react"
import { Mail, MailX } from "lucide-react"
import { setShowNewsletter } from "@/app/admin/actions"

export function NewsletterToggle({ showNewsletter }: { showNewsletter: boolean }) {
  const [pending, startTransition] = useTransition()
  const [visible, setVisible] = useOptimistic(showNewsletter)

  function toggle() {
    startTransition(async () => {
      setVisible(!visible)
      await setShowNewsletter(!visible)
    })
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        {visible ? (
          <Mail className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        ) : (
          <MailX className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        )}
        <div>
          <p id="newsletter-toggle-label" className="font-medium">
            Mostrar la sección de suscripción en la página
          </p>
          <p className="text-sm text-muted-foreground">
            {visible
              ? "Se ve al final del home para que dejen su correo."
              : "Está oculta en la página. Los suscriptores que ya tienes se conservan."}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={visible}
        aria-labelledby="newsletter-toggle-label"
        onClick={toggle}
        disabled={pending}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center self-end rounded-full transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-70 sm:self-auto ${
          visible ? "bg-primary" : "bg-input"
        }`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${
            visible ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  )
}
