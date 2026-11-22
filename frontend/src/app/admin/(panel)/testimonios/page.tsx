import type { Metadata } from "next"
import { Suspense } from "react"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { deleteTestimonial, saveTestimonial } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import type { Testimonial } from "@/lib/types"
import { TestimonialForm } from "./testimonial-form"

export const metadata: Metadata = { title: "Testimonios" }

export default function TestimonialsPage() {
  return (
    <>
      <PageHeader title="Testimonios" description="Se muestran en orden ascendente." />
      <Suspense fallback={<PageSkeleton />}>
        <TestimonialList />
      </Suspense>
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Agregar testimonio</h2>
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <TestimonialForm action={saveTestimonial.bind(null, null)} />
        </div>
      </section>
    </>
  )
}

async function TestimonialList() {
  const testimonials = await adminFetch<Testimonial[]>("/testimonials")
  if (testimonials.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">No hay testimonios.</p>
  }
  return (
    <ul className="flex flex-col gap-4">
      {testimonials.map((testimonial) => (
        <li key={testimonial.id} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <div className="mb-3 flex justify-end">
            <DeleteButton
              action={deleteTestimonial.bind(null, testimonial.id)}
              confirmMessage={`¿Eliminar el testimonio de ${testimonial.name}?`}
            />
          </div>
          <TestimonialForm action={saveTestimonial.bind(null, testimonial.id)} testimonial={testimonial} />
        </li>
      ))}
    </ul>
  )
}
