import type { ComponentProps, ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

function FieldShell({
  id,
  label,
  hint,
  className,
  children,
}: {
  id: string
  label: string
  hint?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

type BaseProps = { name: string; label: string; hint?: string; className?: string; idPrefix?: string }

export function TextField({
  name,
  label,
  hint,
  className,
  idPrefix = "",
  ...props
}: BaseProps & Omit<ComponentProps<"input">, "name" | "id">) {
  const id = `${idPrefix}${name}`
  return (
    <FieldShell id={id} label={label} hint={hint} className={className}>
      <Input id={id} name={name} {...props} />
    </FieldShell>
  )
}

export function TextAreaField({
  name,
  label,
  hint,
  className,
  idPrefix = "",
  ...props
}: BaseProps & Omit<ComponentProps<"textarea">, "name" | "id">) {
  const id = `${idPrefix}${name}`
  return (
    <FieldShell id={id} label={label} hint={hint} className={className}>
      <Textarea id={id} name={name} {...props} />
    </FieldShell>
  )
}

export function SelectField({
  name,
  label,
  hint,
  className,
  idPrefix = "",
  options,
  ...props
}: BaseProps &
  Omit<ComponentProps<"select">, "name" | "id"> & { options: readonly { value: string; label: string }[] }) {
  const id = `${idPrefix}${name}`
  return (
    <FieldShell id={id} label={label} hint={hint} className={className}>
      <select
        id={id}
        name={name}
        className="h-8 w-full rounded-lg border border-input bg-transparent px-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-popover">
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}
