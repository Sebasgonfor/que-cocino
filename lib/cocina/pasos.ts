import { norm } from '@/lib/recetas/normalizar'
import type { Ingrediente } from '@/lib/recetas/tipos'
import { detectarTiempos } from './tiempos'

export function formatearTiempo(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos))
  const seg = String(s % 60).padStart(2, '0')
  const h = Math.floor(s / 3600)
  return h ? `${h}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${seg}` : `${Math.floor(s / 60)}:${seg}`
}

// Spoken form for screen readers: "2 minutos 5 segundos".
export function tiempoHablado(segundos: number): string {
  const s = Math.max(0, Math.ceil(segundos))
  const partes = [
    [Math.floor(s / 3600), 'hora', 'horas'],
    [Math.floor(s / 60) % 60, 'minuto', 'minutos'],
    [s % 60, 'segundo', 'segundos'],
  ] as const
  const texto = partes.filter(([n]) => n).map(([n, uno, varios]) => `${n} ${n === 1 ? uno : varios}`).join(' ')
  return texto || '0 segundos'
}

export type Trozo = { texto: string } | { texto: string; indice: number; segundos: number }

// Splits a step so each detected duration can render as a chip; `indice` ties it to its timer.
export function partirPaso(paso: string): Trozo[] {
  const trozos: Trozo[] = []
  let cursor = 0
  detectarTiempos(paso).forEach((t, indice) => {
    if (t.inicio > cursor) trozos.push({ texto: paso.slice(cursor, t.inicio) })
    trozos.push({ texto: t.texto, indice, segundos: t.segundos })
    cursor = t.fin
  })
  if (cursor < paso.length) trozos.push({ texto: paso.slice(cursor) })
  return trozos
}

// Label from the words before the duration ("Sofríelos 3 minutos…" → "Sofríelos"), else "Paso N".
export function etiquetaTemporizador(paso: string, numero: number): string {
  const [primero] = detectarTiempos(paso)
  const antes = primero ? paso.slice(0, primero.inicio) : paso
  const palabras = antes.match(/[\p{L}]+/gu)?.slice(0, 3)
  if (!palabras?.length) return `Paso ${numero}`
  const texto = palabras.join(' ')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Whole-word match on normalized text, allowing plurals ("huevo" ↔ "huevos", "fríjol" ↔ "frijoles").
export function ingredientesDelPaso(ingredientes: Ingrediente[], paso: string): Ingrediente[] {
  const texto = norm(paso)
  return ingredientes.filter(i => new RegExp(`(?<![a-z])${escapar(norm(i.nombre))}(?:es|s)?(?![a-z])`).test(texto))
}
