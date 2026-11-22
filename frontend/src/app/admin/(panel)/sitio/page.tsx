import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { adminFetch } from "@/lib/admin/api"
import type { SiteSettings } from "@/lib/types"
import { SiteForm } from "./site-form"

export const metadata: Metadata = { title: "Datos del sitio" }

export default function SitePage() {
  return (
    <>
      <PageHeader title="Datos del sitio" description="Nombre, textos de portada, contacto y redes sociales." />
      <Suspense fallback={<PageSkeleton />}>
        <SiteFormLoader />
      </Suspense>
    </>
  )
}

async function SiteFormLoader() {
  const site = await adminFetch<SiteSettings>("/site")
  return <SiteForm site={site} />
}
