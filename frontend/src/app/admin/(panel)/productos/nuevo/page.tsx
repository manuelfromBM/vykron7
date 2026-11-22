import type { Metadata } from "next"
import { PageHeader } from "@/components/admin/page-header"
import { createProduct } from "@/app/admin/actions"
import { ProductForm } from "../product-form"

export const metadata: Metadata = { title: "Nuevo producto" }

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Nuevo producto" />
      <ProductForm action={createProduct} submitLabel="Crear producto" />
    </>
  )
}
