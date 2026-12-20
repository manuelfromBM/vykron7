"use client"

import { useState } from "react"
import { Mail, MapPin, Pencil, Phone, Plus, User, Globe } from "lucide-react"
import { DeleteButton } from "@/components/admin/delete-button"
import { Button } from "@/components/ui/button"
import { deleteSupplier, saveSupplier } from "@/app/admin/actions"
import type { Supplier } from "@/lib/types"
import { SupplierForm } from "./supplier-form"

/** "new" = formulario de alta abierto; un número = editando ese proveedor; null = solo la lista. */
type Editing = "new" | number | null

export function SupplierManager({ suppliers }: { suppliers: Supplier[] }) {
  const [editing, setEditing] = useState<Editing>(null)
  const [notice, setNotice] = useState<string | null>(null)

  function open(target: Editing) {
    setNotice(null)
    setEditing(target)
  }

  function handleSaved(message: string) {
    setEditing(null)
    setNotice(message)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {suppliers.length === 1 ? "1 proveedor" : `${suppliers.length} proveedores`}
        </p>
        {editing !== "new" && (
          <Button onClick={() => open("new")}>
            <Plus data-icon="inline-start" />
            Agregar proveedor
          </Button>
        )}
      </div>

      {notice && (
        <p role="status" className="rounded-lg bg-primary/10 px-4 py-2 text-sm text-primary">
          {notice}
        </p>
      )}

      {editing === "new" && (
        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="mb-4 text-lg font-semibold">Nuevo proveedor</h2>
          <SupplierForm
            action={saveSupplier.bind(null, null)}
            onSuccess={handleSaved}
            onCancel={() => setEditing(null)}
          />
        </section>
      )}

      {suppliers.length === 0 ? (
        editing !== "new" && <p className="py-8 text-center text-muted-foreground">Aún no hay proveedores.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          {suppliers.map((supplier) => (
            <li key={supplier.id} className="p-4">
              {editing === supplier.id ? (
                <>
                  <h2 className="mb-4 font-semibold">Editar «{supplier.name}»</h2>
                  <SupplierForm
                    action={saveSupplier.bind(null, supplier.id)}
                    supplier={supplier}
                    onSuccess={handleSaved}
                    onCancel={() => setEditing(null)}
                  />
                </>
              ) : (
                <SupplierRow supplier={supplier} onEdit={() => open(supplier.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SupplierRow({ supplier, onEdit }: { supplier: Supplier; onEdit: () => void }) {
  const details = [
    { icon: User, value: supplier.contactName },
    { icon: Phone, value: supplier.phone },
    { icon: Mail, value: supplier.email },
    { icon: Globe, value: supplier.website },
    { icon: MapPin, value: supplier.address },
  ].filter((detail) => detail.value)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{supplier.name}</p>
        {details.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {details.map(({ icon: Icon, value }) => (
              <li key={value} className="flex min-w-0 items-center gap-1.5">
                <Icon className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{value}</span>
              </li>
            ))}
          </ul>
        )}
        {supplier.notes && <p className="mt-2 whitespace-pre-line text-sm">{supplier.notes}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Pencil data-icon="inline-start" />
          Editar
        </Button>
        <DeleteButton action={deleteSupplier.bind(null, supplier.id)} confirmMessage={`¿Eliminar a ${supplier.name}?`} />
      </div>
    </div>
  )
}
