import data from '@/data/recetas.json'
import { esBasico, norm } from './normalizar'
import type { Receta } from './tipos'

/** The bundled catalog: the seed for Firestore and the fallback when no credentials are configured. */
export const RECETAS = data as readonly Receta[]

export function listarIngredientes(q?: string, recetas: readonly Receta[] = RECETAS): string[] {
  const nombres = [...new Map(
    recetas.flatMap(r => r.ingredientes)
      .filter(g => !esBasico(g.nombre))
      .map(g => [norm(g.nombre), g.nombre] as const),
  ).values()].sort((a, b) => a.localeCompare(b, 'es'))
  const n = q ? norm(q) : ''
  return n ? nombres.filter(x => norm(x).includes(n)) : nombres
}
