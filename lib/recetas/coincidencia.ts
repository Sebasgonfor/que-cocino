import { RECETAS } from './datos'
import { canon, esBasico, norm } from './normalizar'
import type { Receta } from './tipos'

export type Resultado = Receta & { coincidencia: number | null; faltan: string[] }

const tiene = (nombre: string, tengo: ReadonlySet<string>) => {
  const n = norm(nombre)
  return [...tengo].some(h => n === h || n.startsWith(h + ' '))
}

export function buscar(tengo: readonly string[], recetas: readonly Receta[] = RECETAS): Resultado[] {
  const conocidos = new Set(recetas.flatMap(r => r.ingredientes.map(g => norm(g.nombre))))
  const set = new Set(tengo.map(w => canon(w, conocidos)).filter(Boolean))

  if (!set.size) {
    return [...recetas].sort((a, b) => a.tiempo - b.tiempo).map(r => ({ ...r, coincidencia: null, faltan: [] }))
  }

  return recetas
    .map(r => {
      const necesarios = r.ingredientes.filter(g => !g.opcional && !esBasico(g.nombre))
      const faltan = necesarios.filter(g => !tiene(g.nombre, set)).map(g => g.nombre)
      const coincidencia = necesarios.length ? Math.round((100 * (necesarios.length - faltan.length)) / necesarios.length) : 0
      return { ...r, coincidencia, faltan }
    })
    .filter(r => r.coincidencia > 0)
    .sort((a, b) => b.coincidencia - a.coincidencia || a.faltan.length - b.faltan.length || a.tiempo - b.tiempo)
}
