import { SiteHeader } from "@/components/site-header"
import { WhatsAppFloatButton } from "@/components/whatsapp-float-button"
import { SocialFloatButtons } from "@/components/social-float-buttons"
import { Hero } from "@/components/sections/hero"
import { Catalog } from "@/components/sections/catalog"
import { HowToBuy } from "@/components/sections/how-to-buy"
import { SizeGuide } from "@/components/sections/size-guide"
import { ShippingPayments } from "@/components/sections/shipping-payments"
import { Testimonials } from "@/components/sections/testimonials"
import { SocialFeed } from "@/components/sections/social-feed"
import { AboutBrand } from "@/components/sections/about-brand"
import { Faq } from "@/components/sections/faq"
import { Newsletter } from "@/components/sections/newsletter"
import { Footer } from "@/components/sections/footer"

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Catalog />
        <HowToBuy />
        <SizeGuide />
        <ShippingPayments />
        <Testimonials />
        <SocialFeed />
        <AboutBrand />
        <Faq />
        <Newsletter />
      </main>
      <Footer />
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
        <SocialFloatButtons />
        <WhatsAppFloatButton />
      </div>
    </div>
  )
}
