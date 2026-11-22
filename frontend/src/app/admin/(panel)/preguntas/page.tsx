import type { Metadata } from "next"
import { Suspense } from "react"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { deleteFaq, saveFaq } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import type { Faq } from "@/lib/types"
import { FaqForm } from "./faq-form"

export const metadata: Metadata = { title: "Preguntas frecuentes" }

export default function FaqsPage() {
  return (
    <>
      <PageHeader title="Preguntas frecuentes" description="Se muestran en orden ascendente." />
      <Suspense fallback={<PageSkeleton />}>
        <FaqList />
      </Suspense>
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Agregar pregunta</h2>
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <FaqForm action={saveFaq.bind(null, null)} />
        </div>
      </section>
    </>
  )
}

async function FaqList() {
  const faqs = await adminFetch<Faq[]>("/faqs")
  if (faqs.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">No hay preguntas.</p>
  }
  return (
    <ul className="flex flex-col gap-4">
      {faqs.map((faq) => (
        <li key={faq.id} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <div className="mb-3 flex justify-end">
            <DeleteButton action={deleteFaq.bind(null, faq.id)} confirmMessage="¿Eliminar esta pregunta?" />
          </div>
          <FaqForm action={saveFaq.bind(null, faq.id)} faq={faq} />
        </li>
      ))}
    </ul>
  )
}
