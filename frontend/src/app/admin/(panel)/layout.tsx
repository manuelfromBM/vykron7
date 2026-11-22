import { Suspense } from "react"
import Link from "next/link"
import { BarChart3, ExternalLink, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { logout } from "@/app/admin/actions"
import { SessionGuard } from "@/lib/admin/api"
import { AdminNav, AdminNavLinks } from "./admin-nav"

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row md:gap-10">
      <aside className="flex shrink-0 flex-col gap-4 md:w-52">
        <Link href="/admin" className="font-heading text-xl font-semibold">
          Vykron7 · Admin
        </Link>
        <nav aria-label="Secciones del panel">
          <Suspense fallback={<AdminNavLinks pathname={null} />}>
            <AdminNav />
          </Suspense>
        </nav>
        <div className="flex flex-wrap gap-2 md:mt-4 md:flex-col md:items-start">
          <Button variant="outline" size="sm" render={<Link href="/dashboard" />}>
            <BarChart3 data-icon="inline-start" />
            Ver métricas
          </Button>
          <Button variant="ghost" size="sm" render={<a href="/" target="_blank" rel="noopener noreferrer" />}>
            <ExternalLink data-icon="inline-start" />
            Ver sitio
          </Button>
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOut data-icon="inline-start" />
              Cerrar sesión
            </Button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
      <Suspense>
        <SessionGuard />
      </Suspense>
    </div>
  )
}
