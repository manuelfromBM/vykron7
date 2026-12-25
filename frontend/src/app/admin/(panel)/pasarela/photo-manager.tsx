"use client"

import { useState } from "react"
import { Pencil, Plus, X } from "lucide-react"
import { ActionForm } from "@/components/admin/action-form"
import { DeleteButton } from "@/components/admin/delete-button"
import { TextField } from "@/components/admin/field"
import { ImageUploadButton } from "@/components/admin/image-upload-button"
import { Button } from "@/components/ui/button"
import { createCustomerPhotos, deleteCustomerPhoto, saveCustomerPhoto } from "@/app/admin/actions"
import type { CustomerPhoto } from "@/lib/types"

/** "new" = formulario de alta abierto; un número = editando esa foto; null = solo la lista. */
type Editing = "new" | number | null

export function PhotoManager({ photos }: { photos: CustomerPhoto[] }) {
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
        <p className="text-sm text-muted-foreground">{photos.length === 1 ? "1 foto" : `${photos.length} fotos`}</p>
        {editing !== "new" && (
          <Button onClick={() => open("new")}>
            <Plus data-icon="inline-start" />
            {photos.length === 0 ? "Agregar fotos" : "Agregar otra"}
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
          <h2 className="mb-4 text-lg font-semibold">Agregar fotos</h2>
          <NewPhotoForm onSuccess={handleSaved} onCancel={() => setEditing(null)} />
        </section>
      )}

      {photos.length === 0 ? (
        editing !== "new" && <p className="py-8 text-center text-muted-foreground">Aún no hay fotos en la pasarela.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id} className="flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
              {/* <img>: es solo una vista previa en el admin. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.image} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
              <div className="flex flex-1 flex-col gap-3 p-4">
                {editing === photo.id ? (
                  <EditPhotoForm photo={photo} onSuccess={handleSaved} onCancel={() => setEditing(null)} />
                ) : (
                  <PhotoDetails photo={photo} onEdit={() => open(photo.id)} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function PhotoDetails({ photo, onEdit }: { photo: CustomerPhoto; onEdit: () => void }) {
  return (
    <>
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{photo.name || <span className="text-muted-foreground">Sin nombre</span>}</p>
        {photo.caption && <p className="truncate text-muted-foreground">{photo.caption}</p>}
        <p className="mt-1 text-xs text-muted-foreground">Orden: {photo.position}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Pencil data-icon="inline-start" />
          Editar
        </Button>
        <DeleteButton action={deleteCustomerPhoto.bind(null, photo.id)} confirmMessage="¿Eliminar esta foto de la pasarela?" />
      </div>
    </>
  )
}

function CancelButton({ onCancel }: { onCancel: () => void }) {
  return (
    <Button type="button" variant="outline" onClick={onCancel}>
      Cancelar
    </Button>
  )
}

function NewPhotoForm({ onSuccess, onCancel }: { onSuccess: (message: string) => void; onCancel: () => void }) {
  const [images, setImages] = useState<string[]>([])

  return (
    <ActionForm
      action={createCustomerPhotos}
      submitLabel={images.length > 1 ? `Guardar ${images.length} fotos` : "Guardar"}
      onSuccess={onSuccess}
      secondaryAction={<CancelButton onCancel={onCancel} />}
    >
      <input type="hidden" name="images" value={images.join("\n")} />
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Puedes elegir varias a la vez. Recomendado: fotos verticales.
        </p>
        {images.length > 0 && (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {images.map((url) => (
              <li key={url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="aspect-[3/4] w-full rounded-md object-cover" />
                <button
                  type="button"
                  aria-label="Quitar foto"
                  onClick={() => setImages((prev) => prev.filter((item) => item !== url))}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <ImageUploadButton onUploaded={(url) => setImages((prev) => [...prev, url])} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField idPrefix="photo-new-" name="name" label="Cliente" maxLength={100} placeholder="Ej: @camila (opcional)" />
        <TextField idPrefix="photo-new-" name="caption" label="Prenda" maxLength={200} placeholder="Ej: Polerón Coach (opcional)" />
      </div>
    </ActionForm>
  )
}

function EditPhotoForm({
  photo,
  onSuccess,
  onCancel,
}: {
  photo: CustomerPhoto
  onSuccess: (message: string) => void
  onCancel: () => void
}) {
  const idPrefix = `photo-${photo.id}-`
  return (
    <ActionForm
      action={saveCustomerPhoto.bind(null, photo.id)}
      submitLabel="Guardar"
      onSuccess={onSuccess}
      secondaryAction={<CancelButton onCancel={onCancel} />}
    >
      <TextField idPrefix={idPrefix} name="name" label="Cliente" defaultValue={photo.name} maxLength={100} placeholder="Ej: @camila (opcional)" />
      <TextField idPrefix={idPrefix} name="caption" label="Prenda" defaultValue={photo.caption} maxLength={200} placeholder="Ej: Polerón Coach (opcional)" />
      <TextField idPrefix={idPrefix} name="position" label="Orden" inputMode="numeric" defaultValue={photo.position} hint="Menor número = sale primero." />
    </ActionForm>
  )
}
