import { TextAreaField, TextField } from "@/components/admin/field"
import type { Reservation } from "@/lib/types"

/** Datos del cliente; los comparten el formulario de creación y el de edición. */
export function CustomerFields({ reservation }: { reservation?: Reservation }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          name="customerName"
          label="Reservado para"
          placeholder="Nombre del cliente"
          defaultValue={reservation?.customerName}
          maxLength={100}
          required
        />
        <TextField
          name="customerPhone"
          label="Teléfono"
          inputMode="tel"
          placeholder="9 1234 5678"
          defaultValue={reservation?.customerPhone}
          maxLength={20}
          hint="Para enviarle el link por WhatsApp"
        />
        <TextField
          name="expiresOn"
          label="Reservado hasta"
          type="date"
          defaultValue={reservation?.expiresOn ?? undefined}
          hint="Vacío = sin fecha límite"
        />
      </div>
      <TextAreaField
        name="note"
        label="Nota interna"
        placeholder="Opcional: abono recibido, retiro, envío… El cliente no la ve."
        defaultValue={reservation?.note}
        rows={2}
      />
    </>
  )
}
