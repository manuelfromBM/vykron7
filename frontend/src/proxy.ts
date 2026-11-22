import { NextResponse, type NextRequest } from "next/server"

// Debe coincidir con SESSION_COOKIE en src/lib/admin/session.ts (el proxy no importa módulos server-only).
const SESSION_COOKIE = "vykron7_admin"
const LOGIN_PATH = "/admin/login"

// Chequeo optimista: solo mira si existe la cookie. La API valida el token en cada llamada.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === LOGIN_PATH) return NextResponse.next()
  if (!request.cookies.has(SESSION_COOKIE)) {
    const loginUrl = new URL(LOGIN_PATH, request.nextUrl)
    // Para volver a la sección pedida (p. ej. /dashboard) después de ingresar.
    loginUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(loginUrl)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
}
