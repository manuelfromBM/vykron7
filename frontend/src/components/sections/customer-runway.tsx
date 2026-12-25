import Image from "next/image"
import { Camera } from "lucide-react"
import type { CustomerPhoto, SiteSettings } from "@/lib/types"
import { buildWhatsAppLink } from "@/lib/whatsapp"

/** "Pasarela de clientes": fotos de clientes con la ropa puesta, en una fila deslizable. */
export function CustomerRunway({ photos, site }: { photos: CustomerPhoto[]; site: SiteSettings }) {
  // Sin fotos no se muestra la sección (en vez de dejar un hueco vacío en el home).
  if (photos.length === 0) return null

  const sendPhotoHref = buildWhatsAppLink(
    site.whatsappNumber,
    `Hola! Les mando mi foto con la ropa de ${site.brandName} para la pasarela de clientes.`,
  )

  return (
    <section id="pasarela" className="py-16">
      <div className="mx-auto mb-8 flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <h2 className="mb-2 text-2xl font-semibold text-primary sm:text-3xl">Pasarela de clientes</h2>
          <p className="text-muted-foreground">Así lucen nuestras prendas en quienes ya las compraron.</p>
        </div>
        <a
          href={sendPhotoHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <Camera className="size-4" aria-hidden />
          Mándanos tu foto
        </a>
      </div>

      {/* Fila con scroll horizontal y snap: en el celular se desliza con el dedo, en desktop con la rueda o trackpad. */}
      <ul className="mx-auto flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] sm:px-6">
        {photos.map((photo, index) => {
          const alt = [photo.name, photo.caption].filter(Boolean).join(" con ") || "Cliente usando nuestra ropa"
          return (
            <li key={photo.id} className="w-[70%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]">
              <figure className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
                <Image
                  src={photo.image}
                  alt={alt}
                  fill
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 70vw"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                  loading={index < 4 ? "eager" : "lazy"}
                />
                {(photo.name || photo.caption) && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10 text-white">
                    {photo.name && <p className="truncate text-sm font-semibold">{photo.name}</p>}
                    {photo.caption && <p className="truncate text-xs text-white/80">{photo.caption}</p>}
                  </figcaption>
                )}
              </figure>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
