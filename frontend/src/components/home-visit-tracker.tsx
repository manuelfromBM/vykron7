"use client"

import { useEffect, useRef } from "react"
import { trackHomeVisit } from "@/app/actions"

/** Suma 1 visita cada vez que el home se carga en el navegador. */
export function HomeVisitTracker() {
  // El modo estricto de React ejecuta los efectos dos veces en desarrollo; la ref evita el doble conteo.
  const tracked = useRef(false)

  useEffect(() => {
    if (tracked.current) return
    tracked.current = true
    void trackHomeVisit()
  }, [])

  return null
}
