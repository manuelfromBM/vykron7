import type { Metadata } from "next"
import { Suspense } from "react"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { deleteSupplier, saveSupplier } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import type { Supplier } from "@/lib/types"
import { SupplierForm } from "./supplier-form"

export const metadata: Metadata = { title: "Proveedores" }

export default function SuppliersPage() {
  return (
    <>
      <PageHeader title="Proveedores" description="Datos de contacto y notas de tus proveedores. Solo los ves tú." />
      <Suspense fallback={<PageSkeleton />}>
        <SupplierList />
      </Suspense>
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Agregar proveedor</h2>
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <SupplierForm action={saveSupplier.bind(null, null)} />
        </div>
      </section>
    </>
  )
}

async function SupplierList() {
  const suppliers = await adminFetch<Supplier[]>("/suppliers")
  if (suppliers.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">Aún no hay proveedores.</p>
  }
  return (
    <ul className="flex flex-col gap-4">
      {suppliers.map((supplier) => (
        <li key={supplier.id} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="truncate font-semibold">{supplier.name}</h2>
            <DeleteButton action={deleteSupplier.bind(null, supplier.id)} confirmMessage={`¿Eliminar a ${supplier.name}?`} />
          </div>
          <SupplierForm action={saveSupplier.bind(null, supplier.id)} supplier={supplier} />
        </li>
      ))}
    </ul>
  )
}
