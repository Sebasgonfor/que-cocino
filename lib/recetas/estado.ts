import { canon, esBasico, norm } from './normalizar'
import type { Ingrediente } from './tipos'

export type EstadoIngrediente = 'tienes' | 'falta' | 'opcional' | 'basico'

// User words normalized to known singulars ("Huevos" -> "huevo").
export const canonizar = (tengo: readonly string[], conocidos: ReadonlySet<string>): Set<string> =>
  new Set(tengo.map(w => canon(w, conocidos)).filter(Boolean))

// "cebolla" matches "cebolla larga", never the other way around.
export function tieneIngrediente(nombre: string, tengo: ReadonlySet<string>): boolean {
  const n = norm(nombre)
  for (const h of tengo) if (n === h || n.startsWith(h + ' ')) return true
  return false
}

export function estadoIngrediente(g: Ingrediente, tengo: ReadonlySet<string>): EstadoIngrediente {
  if (esBasico(g.nombre)) return 'basico'
  if (tieneIngrediente(g.nombre, tengo)) return 'tienes'
  return g.opcional ? 'opcional' : 'falta'
}
