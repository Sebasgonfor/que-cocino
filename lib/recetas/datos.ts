import data from '@/data/recetas.json'
import { esBasico, norm } from './normalizar'
import type { Receta } from './tipos'

export const RECETAS = data as readonly Receta[]

const NOMBRES = [...new Map(
  RECETAS.flatMap(r => r.ingredientes)
    .filter(g => !esBasico(g.nombre))
    .map(g => [norm(g.nombre), g.nombre] as const),
).values()].sort((a, b) => a.localeCompare(b, 'es'))

export function listarIngredientes(q?: string): string[] {
  const n = q ? norm(q) : ''
  return n ? NOMBRES.filter(x => norm(x).includes(n)) : [...NOMBRES]
}
