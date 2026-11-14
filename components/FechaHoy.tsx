'use client'

import { useSyncExternalStore } from 'react'

const formato = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })
const hoy = () => {
  const texto = formato.format(new Date())
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
const nada = () => () => {}

// Empty on the server: the layout is prerendered, so a server date would freeze at build time.
export function FechaHoy() {
  const fecha = useSyncExternalStore(nada, hoy, () => '')
  return <span className="block min-h-[1.25em] text-[13px] font-semibold text-secondary sm:text-[15px]">{fecha}</span>
}
