import { ImageOff } from "lucide-react"
import { cn } from "@/lib/utils"

/** Ocupa el lugar de la foto cuando el producto aún no tiene imágenes. */
export function NoImage({ className, label = "Sin foto" }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex size-full flex-col items-center justify-center gap-1 bg-muted text-muted-foreground", className)}>
      <ImageOff className="size-6" aria-hidden />
      {label && <span className="text-xs">{label}</span>}
    </div>
  )
}
