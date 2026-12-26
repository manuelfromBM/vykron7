"use client"

import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export type NavLink = { href: string; label: string }

/** Menú hamburguesa del header: solo en pantallas chicas (en md+ se ve el nav normal). */
export function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  return (
    <div className="md:hidden">
      <Button
        variant="ghost"
        size="icon"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        aria-controls="menu-movil"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>

      {open && (
        <>
          {/* Fondo: un toque afuera cierra el menú. */}
          <div className="fixed inset-x-0 top-full bottom-0 h-dvh bg-black/40" aria-hidden onClick={() => setOpen(false)} />
          <nav
            id="menu-movil"
            aria-label="Menú principal"
            className="absolute inset-x-0 top-full border-b bg-background shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2"
          >
            <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-3.5 text-base font-medium hover:bg-muted hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </div>
  )
}
