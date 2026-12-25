"use client"

import { useState } from "react"
import Link from "next/link"
import { ActionForm } from "@/components/admin/action-form"
import { SelectField, TextAreaField, TextField } from "@/components/admin/field"
import { ImageUploadButton } from "@/components/admin/image-upload-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { stockFieldName } from "@/lib/admin/form-data"
import type { FormState } from "@/lib/admin/form-state"
import { categoryLabels } from "@/lib/products"
import { stockOf } from "@/lib/stock"
import { PRODUCT_CATEGORIES, PRODUCT_TAGS, type AdminProduct } from "@/lib/types"

const categoryOptions = PRODUCT_CATEGORIES.map((value) => ({ value, label: categoryLabels[value] }))

/** Igual que list() en form-data.ts, pero sin repetidos: cada valor es una fila o columna del stock. */
function splitList(value: string): string[] {
  return Array.from(new Set(value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean)))
}

export function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  product?: AdminProduct
  submitLabel: string
}) {
  const [sizes, setSizes] = useState(product?.sizes ?? [])
  const [colors, setColors] = useState(product?.colors ?? [])
  const [images, setImages] = useState(product?.images.join("\n") ?? "")

  return (
    <ActionForm
      action={action}
      submitLabel={submitLabel}
      secondaryAction={
        <Button variant="outline" render={<Link href="/admin/productos" />}>
          Cancelar
        </Button>
      }
    >
      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-2">
        <legend className="sr-only">Datos básicos</legend>
        <TextField name="name" label="Nombre" defaultValue={product?.name} required className="sm:col-span-2" />
        {!product && (
          <TextField
            name="id"
            label="Identificador (opcional)"
            placeholder="se genera desde el nombre"
            pattern="[a-z0-9\-]*"
            hint="Solo minúsculas, números y guiones. No se puede cambiar después."
            className="sm:col-span-2"
          />
        )}
        <SelectField name="category" label="Categoría" options={categoryOptions} defaultValue={product?.category ?? PRODUCT_CATEGORIES[0]} />
        <div className="grid grid-cols-2 gap-4">
          <TextField name="price" label="Precio (CLP)" inputMode="numeric" defaultValue={product?.price} required />
          <TextField name="compareAtPrice" label="Precio anterior" inputMode="numeric" defaultValue={product?.compareAtPrice ?? ""} hint="Opcional, para ofertas." />
        </div>
        <TextField
          name="costPrice"
          label="Precio de costo (CLP)"
          inputMode="numeric"
          defaultValue={product?.costPrice ?? ""}
          hint="Solo lo ves tú, no sale en la tienda. Sirve para calcular la ganancia de cada venta."
        />
        <TextField
          name="batch"
          label="Lote"
          defaultValue={product?.batch ?? ""}
          maxLength={100}
          placeholder="Ej: Lote 3 - marzo 2026"
          hint="Solo lo ves tú. Para saber en qué compra entró este producto."
        />
        <label className="flex items-start gap-3 rounded-lg bg-muted/50 p-3 text-sm sm:col-span-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={product?.active ?? true}
            className="mt-0.5 size-4 accent-primary"
          />
          <span>
            <span className="font-medium">Activo: se muestra en la tienda</span>
            <span className="block text-xs text-muted-foreground">
              Desmárcalo para ocultarlo del catálogo, por ejemplo si todavía no tiene foto. Lo sigues viendo aquí y
              puedes venderlo o reservarlo.
            </span>
          </span>
        </label>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-sm font-medium">Etiquetas</span>
          <div className="flex flex-wrap gap-4">
            {PRODUCT_TAGS.map((tag) => (
              <label key={tag} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="tags" value={tag} defaultChecked={product?.tags.includes(tag)} className="size-4 accent-primary" />
                {tag}
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-2">
        <legend className="sr-only">Variantes</legend>
        <TextField
          name="sizes"
          label="Tallas"
          defaultValue={product?.sizes.join(", ")}
          onChange={(event) => setSizes(splitList(event.target.value))}
          required
          hint="Separadas por coma. Ej: S, M, L, XL"
        />
        <TextField
          name="colors"
          label="Colores"
          defaultValue={product?.colors.join(", ")}
          onChange={(event) => setColors(splitList(event.target.value))}
          required
          hint="Separados por coma."
        />
        <StockGrid sizes={sizes} colors={colors} product={product} />
        <div className="flex flex-col gap-2 sm:col-span-2">
          <TextAreaField
            name="images"
            label="Imágenes"
            value={images}
            onChange={(event) => setImages(event.target.value)}
            rows={3}
            hint="Opcional. Una URL por línea. La primera es la portada. Si aún no tienes foto, deja el producto inactivo. Sube archivos a Cloudinary o pega URLs de un dominio permitido en next.config.ts."
          />
          <ImageUploadButton
            onUploaded={(url) => setImages((prev) => (prev.trim() ? `${prev.trimEnd()}\n${url}` : url))}
          />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <legend className="sr-only">Descripción</legend>
        <TextAreaField name="description" label="Descripción" defaultValue={product?.description} required />
        <TextField name="materials" label="Materiales" defaultValue={product?.materials} required />
      </fieldset>
    </ActionForm>
  )
}

function StockGrid({ sizes, colors, product }: { sizes: string[]; colors: string[]; product?: AdminProduct }) {
  if (sizes.length === 0 || colors.length === 0) {
    return <p className="text-xs text-muted-foreground sm:col-span-2">Agrega tallas y colores para cargar el stock.</p>
  }
  // Los inputs no son controlados: con las keys por talla y color, cada cantidad escrita se
  // conserva aunque se agreguen o quiten otras tallas o colores.
  return (
    <div className="flex flex-col gap-1.5 sm:col-span-2">
      <span className="text-sm font-medium">Stock</span>
      <div className="overflow-x-auto">
        <table className="text-sm">
          <thead>
            <tr>
              <th scope="col" className="sr-only">Color</th>
              {sizes.map((size) => (
                <th key={size} scope="col" className="px-1 pb-1 font-medium text-muted-foreground">
                  {size}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {colors.map((color) => (
              <tr key={color}>
                <th scope="row" className="pr-3 text-left font-normal whitespace-nowrap">
                  {color}
                </th>
                {sizes.map((size) => (
                  <td key={size} className="p-1">
                    <Input
                      type="number"
                      name={stockFieldName(size, color)}
                      aria-label={`Stock ${size} ${color}`}
                      min={0}
                      step={1}
                      inputMode="numeric"
                      defaultValue={product ? stockOf(product, size, color) : 0}
                      className="w-16 text-center tabular-nums"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Unidades disponibles por talla y color. Al registrar una venta se descuentan solas.
      </p>
    </div>
  )
}
