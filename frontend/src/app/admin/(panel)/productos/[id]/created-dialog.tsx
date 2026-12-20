"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

/**
 * Aviso tras crear un producto. Tras crear se abre el formulario de edición de ese mismo producto;
 * sin este aviso es fácil llenarlo creyendo que es uno nuevo y sobrescribir el recién creado.
 */
export function CreatedDialog({ productName, active }: { productName: string; active: boolean }) {
  const [open, setOpen] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  function handleOpenChange(next: boolean) {
    setOpen(next)
    // Quita ?creado=1 para que el aviso no vuelva a salir al recargar la página.
    if (!next) router.replace(pathname, { scroll: false })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <CircleCheck className="size-8 text-primary" aria-hidden />
          <DialogTitle>Producto guardado</DialogTitle>
          <DialogDescription>
            «{productName}» quedó registrado
            {active ? " y ya aparece en el catálogo." : " como inactivo: no se ve en la tienda hasta que lo actives."}{" "}
            ¿Quieres agregar otro producto?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>No, seguir con este</DialogClose>
          <Button render={<Link href="/admin/productos/nuevo" />}>Sí, agregar otro</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
