"use client"

import { ActionForm } from "@/components/admin/action-form"
import { TextAreaField, TextField } from "@/components/admin/field"
import type { FormState } from "@/lib/admin/form-state"
import type { Faq } from "@/lib/types"

export function FaqForm({
  action,
  faq,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  faq?: Faq
}) {
  const idPrefix = `faq-${faq?.id ?? "new"}-`
  return (
    <ActionForm action={action} submitLabel={faq ? "Guardar" : "Agregar pregunta"} resetOnSuccess={!faq}>
      <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
        <TextField idPrefix={idPrefix} name="question" label="Pregunta" defaultValue={faq?.question} required />
        <TextField idPrefix={idPrefix} name="position" label="Orden" inputMode="numeric" defaultValue={faq?.position} placeholder="al final" />
      </div>
      <TextAreaField idPrefix={idPrefix} name="answer" label="Respuesta" defaultValue={faq?.answer} required />
    </ActionForm>
  )
}
