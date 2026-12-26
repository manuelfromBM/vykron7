"use client"

import { ActionForm } from "@/components/admin/action-form"
import { TextAreaField, TextField } from "@/components/admin/field"
import { saveSiteSettings } from "@/app/admin/actions"
import type { SiteSettings } from "@/lib/types"

export function SiteForm({ site }: { site: SiteSettings }) {
  return (
    <ActionForm action={saveSiteSettings} submitLabel="Guardar cambios">
      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-2">
        <legend className="sr-only">Marca</legend>
        <TextField name="brandName" label="Nombre de la marca" defaultValue={site.brandName} required />
        <TextField name="welcomeDiscount" label="Descuento de bienvenida" defaultValue={site.welcomeDiscount} hint="Se muestra en el newsletter, ej. «10% de descuento»." />
        <TextField name="tagline" label="Eslogan" defaultValue={site.tagline} required className="sm:col-span-2" />
        <TextAreaField name="description" label="Descripción" defaultValue={site.description} required className="sm:col-span-2" hint="Aparece en la portada y en buscadores." />
        <TextField name="location" label="Ubicación" defaultValue={site.location} />
        <TextField name="attentionHours" label="Horario de atención" defaultValue={site.attentionHours} />
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-2">
        <legend className="sr-only">Contacto y redes</legend>
        <TextField name="whatsappNumber" label="WhatsApp" defaultValue={site.whatsappNumber} required inputMode="numeric" hint="Código de país + número, sin + ni espacios. Ej: 56912345678" />
        <TextField name="email" label="Correo" type="email" defaultValue={site.email} required />
        <TextField name="instagramUrl" label="Instagram" type="url" defaultValue={site.instagramUrl} required />
        <TextField name="facebookUrl" label="Facebook" type="url" defaultValue={site.facebookUrl} required />
        <TextField name="tiktokUrl" label="TikTok" type="url" defaultValue={site.tiktokUrl} required />
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <legend className="sr-only">Publicaciones en la página</legend>
        <TextAreaField
          name="socialPosts"
          label="Publicaciones para mostrar en la página"
          defaultValue={(site.socialPosts ?? []).join("\n")}
          rows={6}
          placeholder={"https://www.instagram.com/reel/…\nhttps://www.tiktok.com/@vykron7/video/…"}
          hint="Un link por línea (máximo 12), en el orden en que quieres mostrarlos. Sirven posts y reels de Instagram y videos de TikTok. En TikTok usa el link completo (con /video/), no el corto vm.tiktok.com."
        />
      </fieldset>
    </ActionForm>
  )
}
