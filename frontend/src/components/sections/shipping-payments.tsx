import { CreditCard, RefreshCcw, Truck } from "lucide-react"

const items = [
  {
    icon: CreditCard,
    title: "Medios de pago",
    points: ["Transferencia bancaria", "Efectivo en retiro", "Confirmación antes de despachar"],
  },
  {
    icon: Truck,
    title: "Envíos",
    points: [
      "Despacho a todo Chile vía courier, 2-5 días hábiles",
      "Retiro gratis en tienda, Santiago",
      "Costo de envío se informa por WhatsApp según comuna",
    ],
  },
  {
    icon: RefreshCcw,
    title: "Cambios y devoluciones",
    points: [
      "Cambios dentro de 7 días con etiqueta original",
      "Sin uso ni lavado",
      "Escríbenos por WhatsApp para coordinar el cambio",
    ],
  },
]

export function ShippingPayments() {
  return (
    <section className="bg-muted/40 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mb-10 text-2xl font-semibold sm:text-3xl">Envíos, pagos y devoluciones</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {items.map((item) => (
            <div key={item.title} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
              <item.icon className="mb-3 size-7 text-primary" />
              <h3 className="mb-3 font-medium text-primary">{item.title}</h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {item.points.map((point) => (
                  <li key={point}>· {point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
