"use client"

import { useId, useState } from "react"
import { ImageUp, LoaderCircle } from "lucide-react"
import { getUploadSignature } from "@/app/admin/actions"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Límite de imágenes del plan gratuito de Cloudinary.
const MAX_BYTES = 10 * 1024 * 1024

type CloudinaryUploadResponse = { secure_url: string }
type CloudinaryErrorResponse = { error?: { message?: string } }

async function uploadToCloudinary(file: File): Promise<string> {
  const result = await getUploadSignature()
  if (!result.ok) throw new Error(result.message)
  const { cloudName, apiKey, timestamp, folder, signature } = result.signature

  // Los parámetros firmados (folder y timestamp) deben coincidir con los que firmó la API.
  const body = new FormData()
  body.append("file", file)
  body.append("api_key", apiKey)
  body.append("timestamp", String(timestamp))
  body.append("folder", folder)
  body.append("signature", signature)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body })
  if (!res.ok) {
    const error = (await res.json().catch(() => ({}))) as CloudinaryErrorResponse
    throw new Error(error.error?.message ?? `Cloudinary respondió ${res.status}`)
  }
  const data = (await res.json()) as CloudinaryUploadResponse
  return data.secure_url
}

/** Sube imágenes a Cloudinary y entrega la URL de cada una, en el orden elegido. */
export function ImageUploadButton({ onUploaded }: { onUploaded: (url: string) => void }) {
  const inputId = useId()
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(input: HTMLInputElement) {
    const files = Array.from(input.files ?? [])
    // Se limpia para poder volver a elegir el mismo archivo después de un error.
    input.value = ""
    if (files.length === 0) return

    const tooBig = files.find((file) => file.size > MAX_BYTES)
    if (tooBig) {
      setError(`"${tooBig.name}" pesa más de 10 MB.`)
      return
    }

    setError(null)
    setProgress({ done: 0, total: files.length })
    try {
      // En serie para respetar el orden: la primera imagen es la portada.
      for (const [index, file] of files.entries()) {
        onUploaded(await uploadToCloudinary(file))
        setProgress({ done: index + 1, total: files.length })
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo subir la imagen.")
    } finally {
      setProgress(null)
    }
  }

  const busy = progress !== null

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label
        htmlFor={inputId}
        aria-disabled={busy}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "cursor-pointer", busy && "pointer-events-none opacity-50")}
      >
        {busy ? <LoaderCircle className="animate-spin" /> : <ImageUp />}
        {busy ? `Subiendo ${progress.done + 1} de ${progress.total}…` : "Subir imágenes"}
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        multiple
        disabled={busy}
        className="sr-only"
        onChange={(event) => handleFiles(event.currentTarget)}
      />
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
