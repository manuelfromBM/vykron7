import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "¿Cómo compro si no hay pago en línea?",
    answer:
      "Eliges tu producto, nos escribes por WhatsApp con el pedido ya armado, confirmamos stock y coordinamos el pago por transferencia o efectivo antes de despachar.",
  },
  {
    question: "¿Cuánto demora el despacho?",
    answer:
      "Entre 2 y 5 días hábiles a todo Chile vía courier. También puedes retirar gratis en tienda en Santiago.",
  },
  {
    question: "¿Puedo cambiar una prenda si no me queda?",
    answer:
      "Sí, tienes 7 días desde que la recibes para solicitar un cambio, siempre que esté sin uso y con etiqueta original. Escríbenos por WhatsApp para coordinarlo.",
  },
  {
    question: "¿Cómo sé cuál es mi talla?",
    answer:
      "Revisa nuestra guía de tallas con medidas de pecho, cintura y cadera. Si tienes dudas, te ayudamos a elegir por WhatsApp.",
  },
  {
    question: "¿Hacen envíos a regiones?",
    answer:
      "Sí, despachamos a todo Chile. El costo y plazo exacto se confirma por WhatsApp según tu comuna.",
  },
]

export function Faq() {
  return (
    <section id="preguntas-frecuentes" className="bg-muted/40 py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="mb-2 text-2xl font-semibold sm:text-3xl">Preguntas frecuentes</h2>
        <p className="mb-8 text-muted-foreground">
          Las dudas más comunes que recibimos por mensaje privado.
        </p>
        <Accordion>
          {faqs.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
