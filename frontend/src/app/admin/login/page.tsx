import type { Metadata } from "next"
import { Suspense } from "react"
import { LockKeyhole } from "lucide-react"
import { ExpiredNotice, LoginForm } from "./login-form"

export const metadata: Metadata = { title: "Ingresar" }

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-2xl bg-card p-8 ring-1 ring-foreground/10">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
            <LockKeyhole className="size-5" />
          </span>
          <h1 className="text-xl font-semibold">Panel de administración</h1>
          <Suspense>
            <ExpiredNotice />
          </Suspense>
        </div>
        <LoginForm />
      </div>
    </main>
  )
}
