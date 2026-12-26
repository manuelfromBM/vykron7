import { Button } from "@/components/ui/button"
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/social-icons"
import { toSocialEmbed, type SocialEmbed } from "@/lib/social"
import type { SiteSettings } from "@/lib/types"

const NETWORK_LABEL: Record<SocialEmbed["network"], string> = { instagram: "Instagram", tiktok: "TikTok" }

export function SocialFeed({ site }: { site: SiteSettings }) {
  // `?? []`: una caché guardada antes de existir el campo no lo trae.
  const embeds = (site.socialPosts ?? []).map(toSocialEmbed).filter((embed): embed is SocialEmbed => embed !== null)

  return (
    <section id="redes" className="scroll-mt-20 bg-muted/40 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Síguenos y mira nuestros looks</h2>
            <p className="text-muted-foreground">Nuevo contenido todas las semanas en Instagram y TikTok.</p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <Button variant="outline" render={<a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" />}>
              <InstagramIcon data-icon="inline-start" />
              Instagram
            </Button>
            <Button variant="outline" render={<a href={site.facebookUrl} target="_blank" rel="noopener noreferrer" />}>
              <FacebookIcon data-icon="inline-start" />
              Facebook
            </Button>
            <Button variant="outline" render={<a href={site.tiktokUrl} target="_blank" rel="noopener noreferrer" />}>
              <TikTokIcon data-icon="inline-start" />
              TikTok
            </Button>
          </div>
        </div>

        {embeds.length > 0 && (
          // Carrusel horizontal: en el celular se desliza con el dedo, una publicación a la vez.
          <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {embeds.map((embed) => (
              <figure key={embed.url} className="flex w-[326px] max-w-[85vw] shrink-0 snap-start flex-col gap-2">
                <div className="h-[580px] overflow-hidden rounded-xl bg-background ring-1 ring-foreground/10">
                  <iframe
                    src={embed.src}
                    title={`Publicación de ${site.brandName} en ${NETWORK_LABEL[embed.network]}`}
                    loading="lazy"
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write"
                    allowFullScreen
                    className="size-full border-0"
                  />
                </div>
                <figcaption>
                  <a
                    href={embed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground underline-offset-2 hover:text-primary hover:underline"
                  >
                    Ver en {NETWORK_LABEL[embed.network]}
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
