import type { Metadata } from "next"
import { Suspense } from "react"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { deleteSubscriber } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import type { NewsletterSubscriber, SiteSettings } from "@/lib/types"
import { NewsletterToggle } from "./newsletter-toggle"

export const metadata: Metadata = { title: "Suscriptores" }

const dateFormatter = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeStyle: "short" })

export default function SubscribersPage() {
  return (
    <>
      <PageHeader title="Suscriptores" description="Correos registrados en el newsletter." />
      <Suspense fallback={<PageSkeleton />}>
        <SubscriberList />
      </Suspense>
    </>
  )
}

async function SubscriberList() {
  const [site, subscribers] = await Promise.all([
    adminFetch<SiteSettings>("/site"),
    adminFetch<NewsletterSubscriber[]>("/newsletter/subscribers"),
  ])
  const toggle = <NewsletterToggle showNewsletter={site.showNewsletter} />
  if (subscribers.length === 0) {
    return (
      <>
        {toggle}
        <p className="py-12 text-center text-muted-foreground">Todavía no hay suscriptores.</p>
      </>
    )
  }
  return (
    <>
      {toggle}
      <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        {subscribers.map((subscriber) => (
          <li key={subscriber.id} className="flex flex-wrap items-center gap-3 p-3">
            <span className="min-w-0 flex-1 truncate">{subscriber.email}</span>
            <span className="text-xs text-muted-foreground">
              {/* La API devuelve fecha UTC sin zona horaria (SQLite). */}
              {dateFormatter.format(new Date(`${subscriber.createdAt}Z`))}
            </span>
            <DeleteButton
              action={deleteSubscriber.bind(null, subscriber.id)}
              confirmMessage={`¿Eliminar a ${subscriber.email}?`}
              label="Quitar"
            />
          </li>
        ))}
      </ul>
    </>
  )
}
