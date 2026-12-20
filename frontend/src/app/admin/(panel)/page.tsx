import { Suspense } from "react"
import Link from "next/link"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { adminFetch } from "@/lib/admin/api"
import type { Faq, NewsletterSubscriber, Product, Testimonial } from "@/lib/types"

export default function AdminHomePage() {
  return (
    <>
      <PageHeader title="Resumen" description="Lo que hoy se muestra en la página." />
      <Suspense fallback={<PageSkeleton />}>
        <Overview />
      </Suspense>
    </>
  )
}

async function Overview() {
  const [products, testimonials, faqs, subscribers] = await Promise.all([
    adminFetch<Product[]>("/admin/products"),
    adminFetch<Testimonial[]>("/testimonials"),
    adminFetch<Faq[]>("/faqs"),
    adminFetch<NewsletterSubscriber[]>("/newsletter/subscribers"),
  ])

  const cards = [
    { href: "/admin/productos", label: "Productos", value: products.length },
    { href: "/admin/testimonios", label: "Testimonios", value: testimonials.length },
    { href: "/admin/preguntas", label: "Preguntas frecuentes", value: faqs.length },
    { href: "/admin/suscriptores", label: "Suscriptores", value: subscribers.length },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="rounded-xl bg-card p-5 ring-1 ring-foreground/10 transition-colors hover:ring-primary/50"
        >
          <p className="text-sm text-muted-foreground">{card.label}</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{card.value}</p>
        </Link>
      ))}
    </div>
  )
}
