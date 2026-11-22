import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { logout } from "@/app/admin/actions"
import { SessionGuard } from "@/lib/admin/api"

export const metadata: Metadata = {
  title: { default: "Métricas", template: "%s · Métricas" },
  robots: { index: false, follow: false },
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/dashboard" className="font-heading text-xl font-semibold">
            Vykron7 · Métricas
          </Link>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" render={<Link href="/admin" />}>
              <Settings data-icon="inline-start" />
              Ir al admin
            </Button>
            <form action={logout}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut data-icon="inline-start" />
                Cerrar sesión
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      <Suspense>
        <SessionGuard />
      </Suspense>
    </div>
  )
}
