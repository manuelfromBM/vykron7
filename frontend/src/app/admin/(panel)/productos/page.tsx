import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { NoImage } from "@/components/no-image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { adminFetch } from "@/lib/admin/api"
import { categoryLabels } from "@/lib/products"
import { totalStock } from "@/lib/stock"
import type { AdminProduct, SiteSettings } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"
import { ActiveToggle } from "./active-toggle"
import { SoldOutToggle } from "./sold-out-toggle"

export const metadata: Metadata = { title: "Productos" }

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Productos"
        description="El catálogo que aparece en la página. Los productos inactivos no se ven en la tienda."
        actions={
          <Button render={<Link href="/admin/productos/nuevo" />}>
            <Plus data-icon="inline-start" />
            Nuevo producto
          </Button>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <ProductList />
      </Suspense>
    </>
  )
}

async function ProductList() {
  const [products, site] = await Promise.all([
    adminFetch<AdminProduct[]>("/admin/products"),
    adminFetch<SiteSettings>("/site"),
  ])
  const soldOutCount = products.filter((product) => product.active && totalStock(product) === 0).length

  return (
    <div className="flex flex-col gap-4">
      <SoldOutToggle showSoldOut={site.showSoldOut} soldOutCount={soldOutCount} />
      {products.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Aún no hay productos.</p>
      ) : (
        <ProductRows products={products} />
      )}
    </div>
  )
}

function ProductRows({ products }: { products: AdminProduct[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      {products.map((product) => (
        <li key={product.id} className="flex items-center gap-3 pr-3 transition-colors hover:bg-muted/50">
          <Link
            href={`/admin/productos/${product.id}`}
            className={`flex min-w-0 flex-1 items-center gap-4 p-3 ${product.active ? "" : "opacity-60"}`}
          >
            {product.images[0] ? (
              // <img> en vez de next/image: la URL puede ser de cualquier dominio y aquí solo es una vista previa.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.images[0]} alt="" className="size-12 shrink-0 rounded-md object-cover" loading="lazy" />
            ) : (
              <NoImage className="size-12 shrink-0 rounded-md" label="" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{product.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {categoryLabels[product.category]}
                {product.batch && <> · {product.batch}</>}
              </p>
            </div>
            <div className="hidden gap-1 sm:flex">
              {!product.active && <Badge variant="outline">Inactivo</Badge>}
              {product.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <StockSummary units={totalStock(product)} />
            <span className="text-sm tabular-nums">{formatPrice(product.price)}</span>
          </Link>
          <ActiveToggle productId={product.id} productName={product.name} active={product.active} />
        </li>
      ))}
    </ul>
  )
}

function StockSummary({ units }: { units: number }) {
  if (units === 0) return <Badge variant="destructive">Sin stock</Badge>
  return <span className="text-xs text-muted-foreground tabular-nums">{units} u.</span>
}
