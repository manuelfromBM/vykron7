import "server-only"

import { cacheLife, cacheTag } from "next/cache"
import { apiFetch } from "@/lib/api/client"
import type { Faq, Product, SiteSettings, Testimonial } from "@/lib/types"

// Tags que invalida el panel de administración al guardar cambios.
export const CACHE_TAGS = {
  site: "site",
  products: "products",
  testimonials: "testimonials",
  faqs: "faqs",
} as const

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache"
  cacheTag(CACHE_TAGS.site)
  cacheLife("hours")
  return apiFetch<SiteSettings>("/site")
}

export async function getProducts(): Promise<Product[]> {
  "use cache"
  cacheTag(CACHE_TAGS.products)
  cacheLife("hours")
  return apiFetch<Product[]>("/products")
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache"
  cacheTag(CACHE_TAGS.testimonials)
  cacheLife("hours")
  return apiFetch<Testimonial[]>("/testimonials")
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache"
  cacheTag(CACHE_TAGS.faqs)
  cacheLife("hours")
  return apiFetch<Faq[]>("/faqs")
}
