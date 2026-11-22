"use client"

import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { subscribeToNewsletter, type NewsletterState } from "@/app/actions"

const initialState: NewsletterState = { status: "idle" }

export function Newsletter({ welcomeDiscount }: { welcomeDiscount: string }) {
  const [state, formAction, pending] = useActionState(subscribeToNewsletter, initialState)

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl bg-card px-6 py-12 text-center text-card-foreground ring-1 ring-primary/30 sm:px-12">
        <h2 className="text-2xl font-semibold text-primary sm:text-3xl">
          Obtén {welcomeDiscount} en tu primera compra
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Suscríbete para recibir avisos de nuevas colecciones, descuentos exclusivos y lanzamientos antes que nadie.
        </p>

        {state.status === "success" ? (
          <p className="mt-6 text-sm font-medium">
            ¡Gracias por suscribirte! Revisa tu correo para tu código de descuento.
          </p>
        ) : (
          <form
            action={formAction}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <Label htmlFor="newsletter-email" className="sr-only">
              Correo electrónico
            </Label>
            <Input
              id="newsletter-email"
              name="email"
              type="email"
              required
              placeholder="tu@correo.com"
              className="h-10 bg-background text-foreground"
            />
            <Button type="submit" size="lg" className="shrink-0" disabled={pending}>
              {pending ? "Enviando…" : "Quiero mi descuento"}
            </Button>
          </form>
        )}
        {state.status === "error" && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {state.message}
          </p>
        )}
      </div>
    </section>
  )
}
