import Image from "next/image"
import type { SiteSettings } from "@/lib/types"

export type CatalogSection = { id: string; label: string }

/** El último carácter de la marca va en rojo cuando es un número (ej. "Vykron7"), igual que en el hero. */
function splitBrand(name: string): [string, string] {
  return /\d$/.test(name) ? [name.slice(0, -1), name.slice(-1)] : [name, ""]
}

export function CatalogHeader({ site, sections }: { site: SiteSettings; sections: CatalogSection[] }) {
  const [brandBase, brandAccent] = splitBrand(site.brandName)

  return (
    <>
      <header className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 pt-8 pb-4 text-center sm:px-6">
        <Image
          src="/vykron7.jpeg"
          alt={site.brandName}
          width={80}
          height={80}
          preload
          className="size-16 rounded-full object-cover shadow-lg ring-2 ring-primary/40 sm:size-20"
        />
        <h1 className="font-heading text-4xl leading-none tracking-wide uppercase sm:text-5xl">
          {brandBase}
          <span className="text-primary">{brandAccent}</span>
        </h1>
        <p className="text-sm text-muted-foreground">{site.tagline}</p>
      </header>

      {/* Solo los atajos quedan fijos: el logo grande ocuparía media pantalla en el celular. */}
      {sections.length > 0 && (
        <div className="sticky top-0 z-40 border-y bg-background/85 backdrop-blur">
          <nav
            aria-label="Secciones del catálogo"
            className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:justify-center sm:px-6 [&::-webkit-scrollbar]:hidden"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="shrink-0 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}
