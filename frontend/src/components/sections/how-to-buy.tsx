import { MessageSquareText, PackageCheck, ShoppingBag, Truck } from "lucide-react"

const steps = [
  {
    icon: ShoppingBag,
    title: "1. Elige",
    description: "Revisa el catálogo y elige tus prendas, talla y color favoritos.",
  },
  {
    icon: MessageSquareText,
    title: "2. Escríbenos",
    description: "Toca \"Consultar por WhatsApp\" y envíanos tu pedido, ya viene prellenado.",
  },
  {
    icon: PackageCheck,
    title: "3. Confirmamos",
    description: "Te confirmamos stock y coordinamos el pago por transferencia o efectivo.",
  },
  {
    icon: Truck,
    title: "4. Despachamos",
    description: "Preparamos tu pedido y lo enviamos a todo Chile o coordinamos retiro.",
  },
]

export function HowToBuy() {
  return (
    <section id="como-comprar" className="bg-muted/40 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mb-2 text-2xl font-semibold sm:text-3xl">Cómo comprar</h2>
        <p className="mb-10 text-muted-foreground">
          Sin carro de compras ni pasarela de pago: todo se confirma directo contigo.
        </p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.title} className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
              <step.icon className="size-7 text-primary" />
              <h3 className="font-medium text-primary">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
