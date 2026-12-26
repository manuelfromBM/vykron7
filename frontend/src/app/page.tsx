import { SiteHeader } from "@/components/site-header"
import { HomeVisitTracker } from "@/components/home-visit-tracker"
import { WhatsAppFloatButton } from "@/components/whatsapp-float-button"
import { SocialFloatButtons } from "@/components/social-float-buttons"
import { Hero } from "@/components/sections/hero"
import { Catalog } from "@/components/sections/catalog"
import { HowToBuy } from "@/components/sections/how-to-buy"
import { ShippingPayments } from "@/components/sections/shipping-payments"
import { Testimonials } from "@/components/sections/testimonials"
import { CustomerRunway } from "@/components/sections/customer-runway"
import { SocialFeed } from "@/components/sections/social-feed"
import { AboutBrand } from "@/components/sections/about-brand"
import { Faq } from "@/components/sections/faq"
import { Newsletter } from "@/components/sections/newsletter"
import { Footer } from "@/components/sections/footer"
import { getCustomerPhotos, getFaqs, getProducts, getSiteSettings, getTestimonials } from "@/lib/api/public"
import { totalStock } from "@/lib/stock"

export default async function Home() {
  const [site, products, testimonials, faqs, customerPhotos] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getTestimonials(),
    getFaqs(),
    getCustomerPhotos(),
  ])
  const catalogProducts = site.showSoldOut ? products : products.filter((product) => totalStock(product) > 0)

  return (
    <div className="flex flex-1 flex-col">
      <HomeVisitTracker />
      <SiteHeader site={site} />
      <main className="flex-1">
        <Hero site={site} products={catalogProducts} />
        <Catalog products={catalogProducts} brandName={site.brandName} whatsappNumber={site.whatsappNumber} />
        <HowToBuy />
        <ShippingPayments />
        <CustomerRunway photos={customerPhotos} site={site} />
        <Testimonials testimonials={testimonials} />
        <SocialFeed site={site} />
        <AboutBrand site={site} />
        <Faq faqs={faqs} />
        {/* `!== false`: una caché guardada antes de existir el campo no lo trae. */}
        {site.showNewsletter !== false && <Newsletter welcomeDiscount={site.welcomeDiscount} />}
      </main>
      <Footer site={site} />
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
        <SocialFloatButtons site={site} />
        <WhatsAppFloatButton site={site} />
      </div>
    </div>
  )
}
