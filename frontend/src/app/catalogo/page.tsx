import type { Metadata } from "next"
import { CatalogHeader, type CatalogSection } from "@/components/catalog-only/catalog-header"
import { CatalogCarousels } from "@/components/catalog-only/catalog-carousels"
import { WhatsAppFloatButton } from "@/components/whatsapp-float-button"
import { getBestSellers, getProducts, getSiteSettings } from "@/lib/api/public"
import { categoryLabels, categoryOrder } from "@/lib/products"
import { totalStock } from "@/lib/stock"
import type { Product } from "@/lib/types"

// Página solo de catálogo, pensada para compartir el link por WhatsApp.
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings()
  const title = `Catálogo ${site.brandName}`
  return {
    title,
    description: site.tagline,
    openGraph: {
      title,
      description: site.tagline,
      type: "website",
      url: "/catalogo",
      images: [{ url: "/vykron7.jpeg", width: 1024, height: 1024, alt: site.brandName }],
    },
  }
}

export default async function CatalogoPage() {
  const [site, products, bestSellers] = await Promise.all([getSiteSettings(), getProducts(), getBestSellers()])
  const visible = (list: Product[]) => (site.showSoldOut ? list : list.filter((product) => totalStock(product) > 0))
  const catalogProducts = visible(products)
  const topProducts = visible(bestSellers)

  // Mismo criterio que CatalogCarousels, para que los atajos apunten a secciones que existen.
  const hasOffers = catalogProducts.some(
    (p) => p.tags.includes("Oferta") || (p.compareAtPrice !== null && p.compareAtPrice > p.price),
  )
  const sections: CatalogSection[] = [
    ...(hasOffers ? [{ id: "ofertas", label: "Ofertas" }] : []),
    ...(topProducts.length > 0 ? [{ id: "mas-vendidos", label: "Más vendidos" }] : []),
    ...categoryOrder
      .filter((category) => catalogProducts.some((p) => p.category === category))
      .map((category) => ({ id: category, label: categoryLabels[category] })),
  ]

  return (
    <div className="flex flex-1 flex-col">
      <CatalogHeader site={site} sections={sections} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-28 sm:px-6">
        <CatalogCarousels
          products={catalogProducts}
          bestSellers={topProducts}
          brandName={site.brandName}
          whatsappNumber={site.whatsappNumber}
        />
      </main>
      <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">
        {site.brandName} · {site.location}
      </footer>
      <div className="fixed right-5 bottom-5 z-50 sm:right-6 sm:bottom-6">
        <WhatsAppFloatButton site={site} />
      </div>
    </div>
  )
}
