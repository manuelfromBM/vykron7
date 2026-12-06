"use client"

import { useTransition, type ReactNode } from "react"
import { Button } from "@/components/ui/button"

/** Botón que pide confirmación y luego ejecuta una server action sin formulario. */
export function ConfirmButton({
  action,
  confirmMessage,
  pendingLabel,
  variant = "outline",
  children,
}: {
  action: () => Promise<void>
  confirmMessage: string
  pendingLabel: string
  variant?: "default" | "outline" | "destructive" | "secondary" | "ghost"
  children: ReactNode
}) {
  const [pending, startTransition] = useTransition()

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return
        startTransition(() => action())
      }}
    >
      {pending ? pendingLabel : children}
    </Button>
  )
}
