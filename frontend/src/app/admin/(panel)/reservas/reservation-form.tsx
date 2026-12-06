"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"
import { ActionForm } from "@/components/admin/action-form"
import { SelectField, TextField } from "@/components/admin/field"
import { Button } from "@/components/ui/button"
import type { FormState } from "@/lib/admin/form-state"
import { stockOf } from "@/lib/stock"
import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"
import { CustomerFields } from "./customer-fields"

type Line = {
  key: number
  productId: string
  size: string
  color: string
  quantity: string
  unitPrice: string
}

function newLine(key: number, product: Product | undefined): Line {
  return {
    key,
    productId: product?.id ?? "",
    size: product?.sizes[0] ?? "",
    color: product?.colors[0] ?? "",
    quantity: "1",
    unitPrice: "",
  }
}

function toInt(value: string): number | null {
  const digits = value.replace(/[.\s$]/g, "")
  if (!digits) return null
  const number = Number(digits)
  return Number.isInteger(number) ? number : null
}

export function ReservationForm({
  action,
  products,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  products: Product[]
}) {
  const [lines, setLines] = useState<Line[]>(() => [newLine(0, products[0])])
  const [nextKey, setNextKey] = useState(1)
  const byId = new Map(products.map((p) => [p.id, p]))

  function update(key: number, patch: Partial<Line>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)))
  }

  function changeProduct(key: number, productId: string) {
    const product = byId.get(productId)
    // Al cambiar de producto, talla, color y precio vuelven a los del nuevo producto.
    update(key, { ...newLine(key, product), quantity: lines.find((l) => l.key === key)?.quantity ?? "1" })
  }

  function addLine() {
    setLines((current) => [...current, newLine(nextKey, products[0])])
    setNextKey((key) => key + 1)
  }

  const priced = lines.map((line) => {
    const product = byId.get(line.productId)
    const quantity = toInt(line.quantity) ?? 0
    const unitPrice = toInt(line.unitPrice) ?? product?.price ?? 0
    return { line, product, quantity, subtotal: quantity * unitPrice }
  })
  const total = priced.reduce((sum, p) => sum + p.subtotal, 0)
  const units = priced.reduce((sum, p) => sum + p.quantity, 0)

  const payload = lines.map(({ productId, size, color, quantity, unitPrice }) => ({
    productId,
    size,
    color,
    quantity,
    unitPrice,
  }))

  const productOptions = products.map((p) => ({ value: p.id, label: `${p.name} · ${formatPrice(p.price)}` }))
  const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }))

  return (
    <ActionForm action={action} submitLabel="Crear reserva">
      <CustomerFields />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium">Productos</legend>
        <input type="hidden" name="items" value={JSON.stringify(payload)} />
        {priced.map(({ line, product, subtotal }, index) => {
          const available = product ? stockOf(product, line.size, line.color) : 0
          const quantity = toInt(line.quantity) ?? 0
          const prefix = `line-${line.key}-`
          return (
            <div key={line.key} className="flex flex-col gap-3 rounded-lg border border-border p-3">
              <div className="flex items-end gap-2">
                <SelectField
                  name="productId-display"
                  idPrefix={prefix}
                  label={`Producto ${index + 1}`}
                  className="flex-1"
                  value={line.productId}
                  onChange={(event) => changeProduct(line.key, event.target.value)}
                  options={productOptions}
                />
                {lines.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Quitar producto ${index + 1}`}
                    onClick={() => setLines((current) => current.filter((l) => l.key !== line.key))}
                  >
                    <X />
                  </Button>
                )}
              </div>
              {product && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <SelectField
                    name="size-display"
                    idPrefix={prefix}
                    label="Talla"
                    value={line.size}
                    onChange={(event) => update(line.key, { size: event.target.value })}
                    options={toOptions(product.sizes)}
                  />
                  <SelectField
                    name="color-display"
                    idPrefix={prefix}
                    label="Color"
                    value={line.color}
                    onChange={(event) => update(line.key, { color: event.target.value })}
                    options={toOptions(product.colors)}
                  />
                  <TextField
                    name="quantity-display"
                    idPrefix={prefix}
                    label="Cantidad"
                    inputMode="numeric"
                    value={line.quantity}
                    onChange={(event) => update(line.key, { quantity: event.target.value })}
                  />
                  <TextField
                    name="unitPrice-display"
                    idPrefix={prefix}
                    label="Precio unitario"
                    inputMode="numeric"
                    placeholder={String(product.price)}
                    value={line.unitPrice}
                    onChange={(event) => update(line.key, { unitPrice: event.target.value })}
                  />
                </div>
              )}
              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <span className={quantity > available ? "text-destructive" : "text-muted-foreground"}>
                  Stock disponible: {available} {available === 1 ? "unidad" : "unidades"}
                </span>
                <span className="font-medium tabular-nums">Subtotal {formatPrice(subtotal)}</span>
              </div>
            </div>
          )
        })}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" size="sm" onClick={addLine}>
            <Plus data-icon="inline-start" />
            Agregar producto
          </Button>
          <p className="text-sm">
            <span className="text-muted-foreground">
              {units} {units === 1 ? "unidad" : "unidades"} · Total{" "}
            </span>
            <span className="font-semibold tabular-nums">{formatPrice(total)}</span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Precio vacío = precio actual del producto. Las unidades se apartan del stock al crear la reserva.
        </p>
      </fieldset>
    </ActionForm>
  )
}
