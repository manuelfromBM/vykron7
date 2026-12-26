import type { Metadata } from "next";
import { Bebas_Neue, Geist_Mono, Manrope } from "next/font/google";
import { getSiteSettings } from "@/lib/api/public";
import { SITE_URL } from "@/lib/config";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  weight: "400",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    // Las vistas previas de WhatsApp necesitan URLs absolutas (og:image). Definir SITE_URL en producción.
    metadataBase: new URL(SITE_URL),
    title: `${site.brandName} — ${site.tagline}`,
    description: site.description,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${bebasNeue.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
