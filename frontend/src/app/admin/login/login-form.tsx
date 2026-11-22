"use client"

import { Suspense, useActionState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { login } from "@/app/admin/actions"
import { initialFormState } from "@/lib/admin/form-state"

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialFormState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Suspense>
        <NextPathField />
      </Suspense>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
      </div>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
    </form>
  )
}

function NextPathField() {
  const next = useSearchParams().get("next")
  return next ? <input type="hidden" name="next" value={next} /> : null
}

export function ExpiredNotice() {
  const searchParams = useSearchParams()
  if (!searchParams.has("expirada")) return null
  return <p className="text-sm text-muted-foreground">Tu sesión expiró. Vuelve a ingresar.</p>
}
