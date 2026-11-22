import "server-only"

import { cache } from "react"
import { redirect } from "next/navigation"
import { ApiError, apiFetch } from "@/lib/api/client"
import { getSessionToken } from "@/lib/admin/session"

export const LOGIN_PATH = "/admin/login"
const EXPIRED_PATH = `${LOGIN_PATH}?expirada=1`

async function request<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${token}`)
  try {
    return await apiFetch<T>(path, { ...init, headers, cache: "no-store" })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(EXPIRED_PATH)
    throw error
  }
}

/**
 * Valida el token contra la API una vez por request. Hace falta porque varias rutas
 * de lectura son públicas y no rechazarían un token inválido por sí solas.
 */
const verifySession = cache(async (): Promise<string> => {
  const token = await getSessionToken()
  if (!token) redirect(LOGIN_PATH)
  await request(token, "/auth/me")
  return token
})

/** Componente vacío que solo valida la sesión; usar dentro de un <Suspense>. */
export async function SessionGuard(): Promise<null> {
  await verifySession()
  return null
}

/** Llama a la API como administrador. Sin sesión válida redirige al login. */
export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await verifySession()
  return request<T>(token, path, init)
}
