"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export const adminLinks = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/sitio", label: "Datos del sitio" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/reservas", label: "Reservas" },
  { href: "/admin/proveedores", label: "Proveedores" },
  { href: "/admin/testimonios", label: "Testimonios" },
  { href: "/admin/pasarela", label: "Pasarela de clientes" },
  { href: "/admin/preguntas", label: "Preguntas frecuentes" },
  { href: "/admin/suscriptores", label: "Suscriptores" },
] as const

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false
  return href === "/admin" ? pathname === href : pathname.startsWith(href)
}

export function AdminNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex gap-1 overflow-x-auto md:flex-col">
      {adminLinks.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className={cn(
              "block rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              isActive(pathname, link.href) && "bg-muted font-medium text-foreground"
            )}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />
}
