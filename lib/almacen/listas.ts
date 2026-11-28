import { canon } from '@/lib/recetas/normalizar'

const SIN_CONOCIDOS: ReadonlySet<string> = new Set()
const MAX_TEXTO = 80

// Same singular/accent rule the pantry chips use, so "Huevos" and "huevo" are one entry.
export const claveNombre = (s: string) => canon(s, SIN_CONOCIDOS)

export const validarTextos = (crudo: unknown): string[] | null =>
  Array.isArray(crudo) ? crudo.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map(x => x.slice(0, MAX_TEXTO)) : null

export function unirNombres(actuales: string[], nuevos: string[], max: number): string[] {
  const vistos = new Set(actuales.map(claveNombre))
  const lista = [...actuales]
  for (const n of nuevos) {
    const limpio = n.trim().replace(/\s+/g, ' ')
    if (!limpio || vistos.has(claveNombre(limpio)) || lista.length >= max) continue
    vistos.add(claveNombre(limpio))
    lista.push(limpio)
  }
  return lista
}
