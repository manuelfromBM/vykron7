import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { adminFetch } from "@/lib/admin/api"
import type { Supplier } from "@/lib/types"
import { SupplierManager } from "./supplier-manager"

export const metadata: Metadata = { title: "Proveedores" }

export default function SuppliersPage() {
  return (
    <>
      <PageHeader title="Proveedores" description="Datos de contacto y notas de tus proveedores. Solo los ves tú." />
      <Suspense fallback={<PageSkeleton />}>
        <SupplierList />
      </Suspense>
    </>
  )
}

async function SupplierList() {
  const suppliers = await adminFetch<Supplier[]>("/suppliers")
  return <SupplierManager suppliers={suppliers} />
}
