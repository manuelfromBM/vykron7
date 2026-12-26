import "server-only"

// Configuración del servidor. Sin prefijo NEXT_PUBLIC_: estos valores nunca llegan al navegador.

/** URL pública del sitio. Las vistas previas de WhatsApp necesitan URLs absolutas (og:image). */
export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000"
