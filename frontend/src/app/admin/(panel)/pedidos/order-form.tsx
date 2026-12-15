"use client"

import { useState } from "react"
import { ActionForm } from "@/components/admin/action-form"
import { SelectField, TextAreaField, TextField } from "@/components/admin/field"
import type { FormState } from "@/lib/admin/form-state"
import { stockOf } from "@/lib/stock"
import type { AdminProduct } from "@/lib/types"
import { formatPrice } from "@/lib/whatsapp"

export function OrderForm({
  action,
  products,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  products: AdminProduct[]
}) {
  const [productId, setProductId] = useState(products[0]?.id ?? "")
  const [unitPrice, setUnitPrice] = useState("")
  const product = products.find((p) => p.id === productId)

  return (
    <ActionForm action={action} submitLabel="Registrar venta">
      <SelectField
        name="productId"
        label="Producto"
        value={productId}
        onChange={(event) => {
          setProductId(event.target.value)
          // El precio escrito era para el producto anterior.
          setUnitPrice("")
        }}
        options={products.map((p) => ({ value: p.id, label: `${p.name} · ${formatPrice(p.price)}` }))}
        required
      />
      {/* key: al cambiar de producto, las tallas y colores vuelven a la primera opción. */}
      {product && <VariantFields key={product.id} product={product} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField name="quantity" label="Cantidad" inputMode="numeric" defaultValue={1} required />
        <TextField
          name="unitPrice"
          label="Precio unitario"
          inputMode="numeric"
          value={unitPrice}
          onChange={(event) => setUnitPrice(event.target.value)}
          placeholder={product ? String(product.price) : undefined}
          hint="Vacío = precio actual del producto"
        />
        <TextField name="soldOn" label="Fecha de venta" type="date" hint="Vacío = hoy" />
      </div>
      {product && <PriceSummary product={product} unitPrice={unitPrice} onUseCost={setUnitPrice} />}
      <TextField name="customerName" label="Cliente" placeholder="Opcional" maxLength={100} />
      <TextAreaField name="note" label="Nota" placeholder="Opcional: envío, forma de pago, etc." rows={2} />
    </ActionForm>
  )
}

function VariantFields({ product }: { product: AdminProduct }) {
  const [size, setSize] = useState(product.sizes[0] ?? "")
  const [color, setColor] = useState(product.colors[0] ?? "")
  const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }))
  const available = stockOf(product, size, color)

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField
        name="size"
        label="Talla"
        value={size}
        onChange={(event) => setSize(event.target.value)}
        options={toOptions(product.sizes)}
      />
      <SelectField
        name="color"
        label="Color"
        value={color}
        onChange={(event) => setColor(event.target.value)}
        options={toOptions(product.colors)}
      />
      <p className={`text-xs sm:col-span-2 ${available === 0 ? "text-destructive" : "text-muted-foreground"}`}>
        Stock disponible: {available} {available === 1 ? "unidad" : "unidades"}. La venta lo descuenta.
      </p>
    </div>
  )
}

/** Mismo parseo que optionalInt() en form-data.ts: acepta "15.000" o "$15000". */
function parsePrice(value: string): number | null {
  const raw = value.replace(/[.\s$]/g, "")
  if (!raw) return null
  const parsed = Number(raw)
  return Number.isInteger(parsed) ? parsed : null
}

/** Descuento y ganancia por unidad; pide la glosa si el precio queda bajo el de lista. */
function PriceSummary({
  product,
  unitPrice,
  onUseCost,
}: {
  product: AdminProduct
  unitPrice: string
  onUseCost: (value: string) => void
}) {
  const price = parsePrice(unitPrice) ?? product.price
  const discount = product.price - price
  const profit = product.costPrice === null ? null : price - product.costPrice

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-muted/50 p-3 text-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>
          Precio de lista: <strong className="tabular-nums">{formatPrice(product.price)}</strong>
        </span>
        {product.costPrice === null ? (
          <span className="text-muted-foreground">Sin precio de costo cargado</span>
        ) : (
          <span>
            Costo: <strong className="tabular-nums">{formatPrice(product.costPrice)}</strong>
          </span>
        )}
        {profit !== null && (
          <span className={profit < 0 ? "text-destructive" : undefined}>
            Ganancia por unidad: <strong className="tabular-nums">{formatPrice(profit)}</strong>
          </span>
        )}
        {product.costPrice !== null && product.costPrice < product.price && (
          <button
            type="button"
            onClick={() => onUseCost(String(product.costPrice))}
            className="text-xs underline underline-offset-2 hover:text-foreground"
          >
            Vender a precio costo
          </button>
        )}
      </div>
      {discount > 0 && (
        <TextAreaField
          name="discountReason"
          label={`Motivo del descuento (${formatPrice(discount)} menos por unidad)`}
          placeholder="Ej.: se vendió a precio costo porque tenía una falla en la costura"
          rows={2}
          maxLength={500}
          required
          hint="Aplica a cada unidad de esta venta. Si de varias solo una va rebajada, regístrala aparte con cantidad 1."
        />
      )}
    </div>
  )
}
