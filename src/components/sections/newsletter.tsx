"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { siteConfig } from "@/lib/site-config"

export function Newsletter() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email) return
    setSubmitted(true)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl bg-card px-6 py-12 text-center text-card-foreground ring-1 ring-primary/30 sm:px-12">
        <h2 className="text-2xl font-semibold text-primary sm:text-3xl">
          Obtén {siteConfig.welcomeDiscount} en tu primera compra
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Suscríbete para recibir avisos de nuevas colecciones, descuentos exclusivos y lanzamientos antes que nadie.
        </p>

        {submitted ? (
          <p className="mt-6 text-sm font-medium">
            ¡Gracias por suscribirte! Revisa tu correo para tu código de descuento.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <Label htmlFor="newsletter-email" className="sr-only">
              Correo electrónico
            </Label>
            <Input
              id="newsletter-email"
              type="email"
              required
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 bg-background text-foreground"
            />
            <Button type="submit" size="lg" className="shrink-0">
              Quiero mi descuento
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}
