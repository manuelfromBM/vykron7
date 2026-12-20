import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { deleteProduct, updateProduct } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import { ApiError } from "@/lib/api/client"
import type { AdminProduct } from "@/lib/types"
import { ProductForm } from "../product-form"
import { CreatedDialog } from "./created-dialog"

export const metadata: Metadata = { title: "Editar producto" }

export default function EditProductPage({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProduct params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function EditProduct({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  const { id } = await params
  const { creado } = await searchParams

  let product: AdminProduct
  try {
    product = await adminFetch<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  return (
    <>
      <PageHeader
        title={product.name}
        description={`ID: ${product.id}`}
        actions={
          <DeleteButton
            action={deleteProduct.bind(null, product.id)}
            confirmMessage={`¿Eliminar «${product.name}»? Esta acción no se puede deshacer.`}
          />
        }
      />
      {creado && <CreatedDialog key={product.id} productName={product.name} active={product.active} />}
      <ProductForm action={updateProduct.bind(null, product.id)} product={product} submitLabel="Guardar cambios" />
    </>
  )
}
