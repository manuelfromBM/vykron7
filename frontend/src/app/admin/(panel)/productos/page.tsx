import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { CircleCheck, Pencil, Plus } from "lucide-react"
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

export default function ProductsPage({ searchParams }: PageProps<"/admin/productos">) {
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
        <ProductList searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function ProductList({ searchParams }: Pick<PageProps<"/admin/productos">, "searchParams">) {
  const [products, site, { guardado, nuevo }] = await Promise.all([
    adminFetch<AdminProduct[]>("/admin/products"),
    adminFetch<SiteSettings>("/site"),
    searchParams,
  ])
  const soldOutCount = products.filter((product) => product.active && totalStock(product) === 0).length
  const saved = typeof guardado === "string" ? products.find((product) => product.id === guardado) : undefined

  return (
    <div className="flex flex-col gap-4">
      {saved && <SavedNotice product={saved} created={nuevo === "1"} />}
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

/** Aviso tras crear o editar un producto: se vuelve a la lista con atajos para seguir trabajando. */
function SavedNotice({ product, created }: { product: AdminProduct; created: boolean }) {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-xl bg-primary/10 p-4 ring-1 ring-primary/30 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <p className="text-sm">
          «{product.name}» {created ? "quedó registrado" : "se guardó"}
          {product.active ? "." : " como inactivo: no se ve en la tienda hasta que lo actives."}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" size="sm" render={<Link href={`/admin/productos/${product.id}`} />}>
          <Pencil data-icon="inline-start" />
          Editar
        </Button>
        <Button size="sm" render={<Link href="/admin/productos/nuevo" />}>
          <Plus data-icon="inline-start" />
          Agregar otro
        </Button>
      </div>
    </div>
  )
}

function StockSummary({ units }: { units: number }) {
  if (units === 0) return <Badge variant="destructive">Sin stock</Badge>
  return <span className="text-xs text-muted-foreground tabular-nums">{units} u.</span>
}
