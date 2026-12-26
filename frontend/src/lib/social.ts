// Convierte los links guardados en el admin (ya normalizados por el backend) en reproductores incrustables.

export type SocialEmbed = {
  network: "instagram" | "tiktok"
  /** URL del iframe. */
  src: string
  /** Link original, para "Ver en …". */
  url: string
}

const INSTAGRAM = /instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/i
const TIKTOK = /tiktok\.com\/@[\w.-]+\/(?:video|photo)\/(\d+)/i

export function toSocialEmbed(url: string): SocialEmbed | null {
  const instagram = url.match(INSTAGRAM)
  if (instagram) {
    const kind = instagram[1].toLowerCase().startsWith("reel") ? "reel" : instagram[1].toLowerCase()
    return { network: "instagram", src: `https://www.instagram.com/${kind}/${instagram[2]}/embed/`, url }
  }
  const tiktok = url.match(TIKTOK)
  if (tiktok) {
    // Reproductor oficial de TikTok: solo el video, se adapta al tamaño del contenedor.
    return { network: "tiktok", src: `https://www.tiktok.com/player/v1/${tiktok[1]}?description=1&music_info=0&rel=0`, url }
  }
  return null
}
