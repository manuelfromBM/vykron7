import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { DeleteButton } from "@/components/admin/delete-button"
import { PageHeader, PageSkeleton } from "@/components/admin/page-header"
import { createOrder, deleteOrder } from "@/app/admin/actions"
import { adminFetch } from "@/lib/admin/api"
import type { AdminProduct, Order } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"
import { OrderForm } from "./order-form"

export const metadata: Metadata = { title: "Pedidos" }

const dateFormatter = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" })

export default function OrdersPage() {
  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Registra aquí cada venta que cierres por WhatsApp. Las métricas se ven en el dashboard."
      />
      <Suspense fallback={<PageSkeleton />}>
        <NewOrder />
        <OrderList />
      </Suspense>
    </>
  )
}

async function NewOrder() {
  const products = await adminFetch<AdminProduct[]>("/admin/products")
  if (products.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Primero <Link href="/admin/productos/nuevo" className="underline">agrega un producto</Link>.
      </p>
    )
  }
  return (
    <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
      <h2 className="mb-3 text-lg font-semibold">Registrar venta</h2>
      <OrderForm action={createOrder} products={products} />
    </section>
  )
}

async function OrderList() {
  const orders = await adminFetch<Order[]>("/orders")
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-lg font-semibold">Últimas ventas</h2>
      {orders.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">Todavía no hay ventas registradas.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {order.quantity} × {order.productName}
                  {order.productId === null && <span className="text-xs text-muted-foreground"> (eliminado)</span>}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {[order.size, order.color, order.customerName].filter(Boolean).join(" · ")}
                  {order.note && ` — ${order.note}`}
                </p>
                <OrderDiscount order={order} />
              </div>
              <span className="text-xs text-muted-foreground">
                {/* La API devuelve fecha UTC sin zona horaria (SQLite). */}
                {dateFormatter.format(new Date(`${order.soldAt}Z`))}
              </span>
              <div className="text-right">
                <p className="text-sm font-medium tabular-nums">{formatPrice(order.quantity * order.unitPrice)}</p>
                {order.unitCost !== null && (
                  <p
                    className={`text-xs tabular-nums ${order.unitPrice < order.unitCost ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    Ganancia {formatPrice(order.quantity * (order.unitPrice - order.unitCost))}
                  </p>
                )}
              </div>
              <DeleteButton
                action={deleteOrder.bind(null, order.id)}
                confirmMessage={`¿Eliminar la venta de ${order.productName}?`}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function OrderDiscount({ order }: { order: Order }) {
  if (order.listPrice === null || order.unitPrice >= order.listPrice) return null
  const discount = (order.listPrice - order.unitPrice) * order.quantity
  return (
    <p className="mt-1 text-xs">
      <span className="font-medium text-amber-700 dark:text-amber-400">
        −{formatPrice(discount)} bajo lista ({formatPrice(order.listPrice)} c/u)
      </span>
      {order.discountReason && <span className="text-muted-foreground"> · {order.discountReason}</span>}
    </p>
  )
}
