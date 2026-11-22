import "server-only"

import { cookies } from "next/headers"

export const SESSION_COOKIE = "vykron7_admin"
// "/" y no "/admin": la misma sesión sirve para el panel y para /dashboard.
const COOKIE_PATH = "/"

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value
}

export async function createSession(token: string, expiresAt: Date): Promise<void> {
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: COOKIE_PATH,
    expires: expiresAt,
  })
}

export async function deleteSession(): Promise<void> {
  ;(await cookies()).delete({ name: SESSION_COOKIE, path: COOKIE_PATH })
}
