"use client"

import { useSyncExternalStore } from "react"

/** Una línea del pedido: un producto en una talla y color. */
export type CartItem = {
  productId: string
  size: string
  color: string
  quantity: number
}

const STORAGE_KEY = "vykron7-pedido"
const EMPTY: CartItem[] = []

let items: CartItem[] = EMPTY
let loaded = false
const listeners = new Set<() => void>()

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.productId === "string" &&
    typeof item.size === "string" &&
    typeof item.color === "string" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  )
}

// El pedido vive en localStorage para que sobreviva a una recarga. Si el navegador lo bloquea, queda en memoria.
function read(): CartItem[] {
  if (!loaded) {
    loaded = true
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")
      items = Array.isArray(parsed) ? parsed.filter(isCartItem) : EMPTY
    } catch {
      items = EMPTY
    }
  }
  return items
}

function write(next: CartItem[]) {
  items = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Sin almacenamiento el pedido sigue funcionando mientras la página esté abierta.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function sameLine(a: CartItem, b: Pick<CartItem, "productId" | "size" | "color">) {
  return a.productId === b.productId && a.size === b.size && a.color === b.color
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export const cart = {
  /** Suma unidades a la línea (o la crea), sin pasar de `max` (el stock de esa variante). */
  add(item: CartItem, max: number) {
    const current = read()
    const existing = current.find((line) => sameLine(line, item))
    if (existing) {
      write(current.map((line) => (line === existing ? { ...line, quantity: Math.min(line.quantity + item.quantity, max) } : line)))
    } else {
      write([...current, { ...item, quantity: Math.min(item.quantity, max) }])
    }
  },
  setQuantity(item: CartItem, quantity: number) {
    write(
      quantity <= 0
        ? read().filter((line) => !sameLine(line, item))
        : read().map((line) => (sameLine(line, item) ? { ...line, quantity } : line)),
    )
  },
  remove(item: CartItem) {
    write(read().filter((line) => !sameLine(line, item)))
  },
  clear() {
    write(EMPTY)
  },
}

// Panel del pedido: abierto/cerrado compartido, para que lo abra tanto la barra flotante como el botón del nav.
let panelOpen = false
const panelListeners = new Set<() => void>()

function subscribePanel(listener: () => void) {
  panelListeners.add(listener)
  return () => {
    panelListeners.delete(listener)
  }
}

export function useOrderPanelOpen(): boolean {
  return useSyncExternalStore(subscribePanel, () => panelOpen, () => false)
}

export function setOrderPanelOpen(open: boolean) {
  panelOpen = open
  panelListeners.forEach((listener) => listener())
}

/** Unidades totales del pedido (para el contador del nav). */
export function useCartUnits(): number {
  return useCart().reduce((sum, item) => sum + item.quantity, 0)
}
