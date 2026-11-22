import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

import type { Faq as FaqItem } from "@/lib/types"

export function Faq({ faqs }: { faqs: FaqItem[] }) {
  return (
    <section id="preguntas-frecuentes" className="bg-muted/40 py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="mb-2 text-2xl font-semibold sm:text-3xl">Preguntas frecuentes</h2>
        <p className="mb-8 text-muted-foreground">
          Las dudas más comunes que recibimos por mensaje privado.
        </p>
        <Accordion>
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={String(faq.id)}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
