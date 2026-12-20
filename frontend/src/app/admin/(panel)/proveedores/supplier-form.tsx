"use client"

import { ActionForm } from "@/components/admin/action-form"
import { TextAreaField, TextField } from "@/components/admin/field"
import { Button } from "@/components/ui/button"
import type { FormState } from "@/lib/admin/form-state"
import type { Supplier } from "@/lib/types"

export function SupplierForm({
  action,
  supplier,
  onSuccess,
  onCancel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  supplier?: Supplier
  onSuccess?: (message: string) => void
  onCancel?: () => void
}) {
  const idPrefix = `supplier-${supplier?.id ?? "new"}-`
  return (
    <ActionForm
      action={action}
      submitLabel={supplier ? "Guardar cambios" : "Guardar proveedor"}
      onSuccess={onSuccess}
      secondaryAction={
        onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField idPrefix={idPrefix} name="name" label="Nombre" defaultValue={supplier?.name} required maxLength={200} />
        <TextField idPrefix={idPrefix} name="contactName" label="Persona de contacto" defaultValue={supplier?.contactName} maxLength={200} />
        <TextField idPrefix={idPrefix} name="phone" label="Teléfono / WhatsApp" type="tel" defaultValue={supplier?.phone} maxLength={50} />
        <TextField idPrefix={idPrefix} name="email" label="Email" type="email" defaultValue={supplier?.email} maxLength={320} />
        <TextField
          idPrefix={idPrefix}
          name="website"
          label="Web o redes"
          defaultValue={supplier?.website}
          maxLength={500}
          placeholder="https://instagram.com/..."
        />
        <TextField idPrefix={idPrefix} name="address" label="Dirección" defaultValue={supplier?.address} maxLength={300} />
      </div>
      <TextAreaField
        idPrefix={idPrefix}
        name="notes"
        label="Notas"
        defaultValue={supplier?.notes}
        rows={3}
        hint="Qué te vende, precios, condiciones, tiempos de entrega, etc."
      />
    </ActionForm>
  )
}
