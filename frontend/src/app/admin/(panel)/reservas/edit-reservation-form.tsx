"use client"

import { ActionForm } from "@/components/admin/action-form"
import type { FormState } from "@/lib/admin/form-state"
import type { Reservation } from "@/lib/types"
import { CustomerFields } from "./customer-fields"

export function EditReservationForm({
  action,
  reservation,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  reservation: Reservation
}) {
  return (
    <ActionForm action={action} submitLabel="Guardar datos">
      <CustomerFields reservation={reservation} />
    </ActionForm>
  )
}
