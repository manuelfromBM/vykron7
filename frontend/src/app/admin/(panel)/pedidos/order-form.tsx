"use client"

import { useState } from "react"
import { ActionForm } from "@/components/admin/action-form"
import { SelectField, TextAreaField, TextField } from "@/components/admin/field"
import type { FormState } from "@/lib/admin/form-state"
import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

export function OrderForm({
  action,
  products,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  products: Product[]
}) {
  const [productId, setProductId] = useState(products[0]?.id ?? "")
  const product = products.find((p) => p.id === productId)
  const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }))

  return (
    <ActionForm action={action} submitLabel="Registrar venta">
      <SelectField
        name="productId"
        label="Producto"
        value={productId}
        onChange={(event) => setProductId(event.target.value)}
        options={products.map((p) => ({ value: p.id, label: `${p.name} · ${formatPrice(p.price)}` }))}
        required
      />
      {/* key: al cambiar de producto, las tallas y colores vuelven a la primera opción. */}
      <div key={productId} className="grid gap-4 sm:grid-cols-2">
        <SelectField name="size" label="Talla" options={toOptions(product?.sizes ?? [])} />
        <SelectField name="color" label="Color" options={toOptions(product?.colors ?? [])} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField name="quantity" label="Cantidad" inputMode="numeric" defaultValue={1} required />
        <TextField
          name="unitPrice"
          label="Precio unitario"
          inputMode="numeric"
          placeholder={product ? String(product.price) : undefined}
          hint="Vacío = precio actual del producto"
        />
        <TextField name="soldOn" label="Fecha de venta" type="date" hint="Vacío = hoy" />
      </div>
      <TextField name="customerName" label="Cliente" placeholder="Opcional" maxLength={100} />
      <TextAreaField name="note" label="Nota" placeholder="Opcional: descuento aplicado, envío, etc." rows={2} />
    </ActionForm>
  )
}
