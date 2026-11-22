"use client"

import { ActionForm } from "@/components/admin/action-form"
import { TextAreaField, TextField } from "@/components/admin/field"
import type { FormState } from "@/lib/admin/form-state"
import type { Testimonial } from "@/lib/types"

export function TestimonialForm({
  action,
  testimonial,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  testimonial?: Testimonial
}) {
  const idPrefix = `testimonial-${testimonial?.id ?? "new"}-`
  return (
    <ActionForm
      action={action}
      submitLabel={testimonial ? "Guardar" : "Agregar testimonio"}
      resetOnSuccess={!testimonial}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
        <TextField idPrefix={idPrefix} name="name" label="Nombre" defaultValue={testimonial?.name} required />
        <TextField idPrefix={idPrefix} name="position" label="Orden" inputMode="numeric" defaultValue={testimonial?.position} placeholder="al final" />
      </div>
      <TextAreaField idPrefix={idPrefix} name="text" label="Testimonio" defaultValue={testimonial?.text} required />
      <TextField idPrefix={idPrefix} name="avatar" label="URL de la foto" type="url" defaultValue={testimonial?.avatar} required />
    </ActionForm>
  )
}
