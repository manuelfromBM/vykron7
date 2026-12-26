"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/types"

export function ProductCarousel({
  id,
  title,
  products,
  onSelect,
}: {
  /** Ancla para enlazar directo al carrusel (ej. /catalogo#ofertas). */
  id?: string
  title: string
  products: Product[]
  onSelect: (product: Product) => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const updateArrows = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setCanPrev(track.scrollLeft > 4)
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    updateArrows()
    const observer = new ResizeObserver(updateArrows)
    observer.observe(track)
    return () => observer.disconnect()
  }, [updateArrows, products])

  function scrollByPage(direction: 1 | -1) {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: "smooth" })
  }

  return (
    <div id={id} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-2xl sm:text-3xl">
          {title} <span className="text-base text-muted-foreground">({products.length})</span>
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label={`Anterior en ${title}`}
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={`Siguiente en ${title}`}
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={updateArrows}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[70%] shrink-0 snap-start [&>*]:h-full sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]"
          >
            <ProductCard product={product} onSelect={onSelect} />
          </div>
        ))}
      </div>
    </div>
  )
}
