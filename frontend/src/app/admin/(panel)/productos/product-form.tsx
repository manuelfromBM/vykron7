"use client"

import { ActionForm } from "@/components/admin/action-form"
import { SelectField, TextAreaField, TextField } from "@/components/admin/field"
import type { FormState } from "@/lib/admin/form-state"
import { categoryLabels } from "@/lib/products"
import { PRODUCT_CATEGORIES, PRODUCT_TAGS, type Product } from "@/lib/types"

const categoryOptions = PRODUCT_CATEGORIES.map((value) => ({ value, label: categoryLabels[value] }))

export function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  product?: Product
  submitLabel: string
}) {
  return (
    <ActionForm action={action} submitLabel={submitLabel}>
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
        <TextField name="sizes" label="Tallas" defaultValue={product?.sizes.join(", ")} required hint="Separadas por coma. Ej: S, M, L, XL" />
        <TextField name="colors" label="Colores" defaultValue={product?.colors.join(", ")} required hint="Separados por coma." />
        <TextAreaField
          name="images"
          label="Imágenes"
          defaultValue={product?.images.join("\n")}
          required
          rows={3}
          className="sm:col-span-2"
          hint="Una URL por línea. La primera es la portada. El dominio debe estar permitido en next.config.ts."
        />
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <legend className="sr-only">Descripción</legend>
        <TextAreaField name="description" label="Descripción" defaultValue={product?.description} required />
        <TextField name="materials" label="Materiales" defaultValue={product?.materials} required />
      </fieldset>
    </ActionForm>
  )
}
