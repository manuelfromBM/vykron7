import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/social-icons"
import type { SiteSettings } from "@/lib/types"

const socialLinks = (site: SiteSettings) => [
  {
    href: site.instagramUrl,
    label: "Síguenos en Instagram",
    icon: InstagramIcon,
    className: "bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888]",
  },
  {
    href: site.facebookUrl,
    label: "Síguenos en Facebook",
    icon: FacebookIcon,
    className: "bg-[#1877F2]",
  },
  {
    href: site.tiktokUrl,
    label: "Síguenos en TikTok",
    icon: TikTokIcon,
    className: "bg-black",
  },
]

export function SocialFloatButtons({ site }: { site: SiteSettings }) {
  return (
    <div className="flex flex-col items-center gap-3">
      {socialLinks(site).map((social) => (
        <a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          className={`flex size-12 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-110 active:scale-95 ${social.className}`}
        >
          <social.icon className="size-6" />
        </a>
      ))}
    </div>
  )
}
