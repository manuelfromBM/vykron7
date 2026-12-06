"use server"

import { ApiError, apiFetch } from "@/lib/api/client"

export type NewsletterState = { status: "idle" | "success" } | { status: "error"; message: string }

export async function subscribeToNewsletter(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const email = String(formData.get("email") ?? "").trim()
  if (!email) return { status: "error", message: "Ingresa tu correo." }

  try {
    await apiFetch("/newsletter/subscribe", { method: "POST", body: JSON.stringify({ email }) })
    return { status: "success" }
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) {
      return { status: "error", message: "Ese correo no parece válido." }
    }
    return { status: "error", message: "No pudimos registrar tu correo. Intenta de nuevo más tarde." }
  }
}

/** Registra un clic en "Consultar por WhatsApp" para las métricas. Nunca falla hacia el usuario. */
export async function trackWhatsAppClick(productId: string | null): Promise<void> {
  try {
    await apiFetch("/events/whatsapp-click", { method: "POST", body: JSON.stringify({ productId }) })
  } catch {
    // Una métrica perdida no debe romper la consulta del cliente.
  }
}

/** Registra una carga de la página principal para las métricas. Nunca falla hacia el usuario. */
export async function trackHomeVisit(): Promise<void> {
  try {
    await apiFetch("/events/home-visit", { method: "POST" })
  } catch {
    // Una métrica perdida no debe afectar la navegación.
  }
}
