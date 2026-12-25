import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { adminFetch } from "@/lib/admin/api"
import type { CustomerPhoto } from "@/lib/types"
import { PhotoManager } from "./photo-manager"

export const metadata: Metadata = { title: "Pasarela de clientes" }

export default function CustomerRunwayPage() {
  return (
    <>
      <PageHeader
        title="Pasarela de clientes"
        description="Fotos de clientes con la ropa puesta. Salen en el home en este orden; si no hay ninguna, la sección no se muestra."
      />
      <Suspense fallback={<PageSkeleton />}>
        <PhotoList />
      </Suspense>
    </>
  )
}

async function PhotoList() {
  const photos = await adminFetch<CustomerPhoto[]>("/customer-photos")
  return <PhotoManager photos={photos} />
}
