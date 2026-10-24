import Image from "next/image"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Camila R.",
    text: "Pedí por WhatsApp y me confirmaron todo en minutos. La parka llegó tal cual la foto, excelente calidad.",
    avatar: "https://picsum.photos/seed/testimonio-camila/120/120",
  },
  {
    name: "Matías S.",
    text: "Muy buena atención, me ayudaron a elegir la talla y el pedido llegó rapidísimo a mi casa.",
    avatar: "https://picsum.photos/seed/testimonio-matias/120/120",
  },
  {
    name: "Fernanda T.",
    text: "Compro seguido acá, la ropa es de buena calidad y el proceso por WhatsApp es súper fácil.",
    avatar: "https://picsum.photos/seed/testimonio-fernanda/120/120",
  },
]

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="mb-2 text-2xl font-semibold text-primary sm:text-3xl">Lo que dicen nuestras clientas y clientes</h2>
      <p className="mb-10 text-muted-foreground">Compras reales, confirmadas por WhatsApp.</p>
      <div className="grid gap-6 sm:grid-cols-3">
        {testimonials.map((testimonial) => (
          <div key={testimonial.name} className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex gap-0.5 text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">&ldquo;{testimonial.text}&rdquo;</p>
            <div className="mt-auto flex items-center gap-3 pt-2">
              <Image
                src={testimonial.avatar}
                alt={testimonial.name}
                width={36}
                height={36}
                className="rounded-full"
              />
              <span className="text-sm font-medium">{testimonial.name}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
