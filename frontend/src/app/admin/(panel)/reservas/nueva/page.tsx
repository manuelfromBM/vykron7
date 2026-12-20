import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { createReservation } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import type { Product } from "@/lib/types"
import { ReservationForm } from "../reservation-form"

export const metadata: Metadata = { title: "Nueva reserva" }

export default function NewReservationPage() {
  return (
    <>
      <PageHeader title="Nueva reserva" description="Elige los productos y para quién quedan apartados." />
      <Suspense fallback={<PageSkeleton />}>
        <NewReservation />
      </Suspense>
    </>
  )
}

async function NewReservation() {
  const products = await adminFetch<Product[]>("/admin/products")
  if (products.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Primero <Link href="/admin/productos/nuevo" className="underline">agrega un producto</Link>.
      </p>
    )
  }
  return (
    <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
      <ReservationForm action={createReservation} products={products} />
    </section>
  )
}
