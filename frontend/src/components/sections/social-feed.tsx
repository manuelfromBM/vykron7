import Image from "next/image"
import { Button } from "@/components/ui/button"
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/social-icons"
import type { SiteSettings } from "@/lib/types"

const posts = Array.from({ length: 6 }).map((_, i) => ({
  id: i,
  image: `https://picsum.photos/seed/lumen-social-${i}/400/400`,
}))

export function SocialFeed({ site }: { site: SiteSettings }) {
  return (
    <section className="bg-muted/40 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Síguenos y mira nuestros looks</h2>
            <p className="text-muted-foreground">Nuevo contenido todas las semanas en Instagram y TikTok.</p>
          </div>
          <div className="flex gap-3">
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
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {posts.map((post) => (
            <a
              key={post.id}
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block aspect-square overflow-hidden rounded-lg"
            >
              <Image src={post.image} alt="Publicación en redes sociales" fill sizes="200px" className="object-cover transition-transform hover:scale-105" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
