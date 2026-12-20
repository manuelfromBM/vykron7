"use client"

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { initialFormState, type FormState } from "@/lib/admin/form-state"
import { cn } from "@/lib/utils"

type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>

/**
 * Formulario conectado a una server action. Envía con onSubmit en lugar de `action`
 * para que React no limpie los campos cuando la API devuelve un error.
 */
export function ActionForm({
  action,
  submitLabel,
  resetOnSuccess = false,
  onSuccess,
  secondaryAction,
  className,
  children,
}: {
  action: FormAction
  submitLabel: string
  resetOnSuccess?: boolean
  /** Se llama con el mensaje cada vez que la action termina bien (ej. para cerrar el formulario). */
  onSuccess?: (message: string) => void
  /** Botón extra junto al de enviar (ej. "Cancelar"). */
  secondaryAction?: ReactNode
  className?: string
  children: ReactNode
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState)
  const formRef = useRef<HTMLFormElement>(null)

  // Ref para no volver a disparar el efecto si el padre pasa un callback nuevo en cada render.
  const onSuccessRef = useRef(onSuccess)
  useEffect(() => {
    onSuccessRef.current = onSuccess
  })

  useEffect(() => {
    if (state.status !== "success") return
    if (resetOnSuccess) formRef.current?.reset()
    onSuccessRef.current?.(state.message)
  }, [state, resetOnSuccess])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(() => formAction(formData))
  }

  return (
    <form ref={formRef} method="post" onSubmit={handleSubmit} className={cn("flex flex-col gap-4", className)}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : submitLabel}
        </Button>
        {secondaryAction}
        {state.status !== "idle" && (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={cn("text-sm", state.status === "error" ? "text-destructive" : "text-primary")}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  )
}
