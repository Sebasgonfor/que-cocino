import type { Categoria, Receta } from './tipos'

export const CATEGORIAS = ['desayuno', 'almuerzo', 'cena', 'postre', 'snack'] as const satisfies readonly Categoria[]
const DIFICULTADES = ['facil', 'media'] as const

export type Filtros = { categoria?: Categoria; tiempoMax?: number; dificultad?: Receta['dificultad'] }
export type LecturaFiltros = { ok: true; filtros: Filtros } | { ok: false; mensaje: string }

const MAX_MINUTOS = 1440

export function leerFiltros(params: URLSearchParams): LecturaFiltros {
  const filtros: Filtros = {}

  const categoria = params.get('categoria')?.trim().toLowerCase()
  if (categoria) {
    if (!(CATEGORIAS as readonly string[]).includes(categoria)) {
      return { ok: false, mensaje: `El parámetro 'categoria' debe ser uno de: ${CATEGORIAS.join(', ')}.` }
    }
    filtros.categoria = categoria as Categoria
  }

  const tiempo = params.get('tiempoMax')?.trim()
  if (tiempo) {
    const n = Number(tiempo)
    if (!/^\d+$/.test(tiempo) || n < 1 || n > MAX_MINUTOS) {
      return { ok: false, mensaje: `El parámetro 'tiempoMax' debe ser un número entero de minutos entre 1 y ${MAX_MINUTOS}.` }
    }
    filtros.tiempoMax = n
  }

  const dificultad = params.get('dificultad')?.trim().toLowerCase()
  if (dificultad) {
    if (!(DIFICULTADES as readonly string[]).includes(dificultad)) {
      return { ok: false, mensaje: `El parámetro 'dificultad' debe ser uno de: ${DIFICULTADES.join(', ')}.` }
    }
    filtros.dificultad = dificultad as Receta['dificultad']
  }

  return { ok: true, filtros }
}

export const filtrar = <T extends Receta>(lista: readonly T[], f: Filtros): T[] =>
  lista.filter(
    r =>
      (!f.categoria || r.categoria === f.categoria) &&
      (f.tiempoMax === undefined || r.tiempo <= f.tiempoMax) &&
      (!f.dificultad || r.dificultad === f.dificultad),
  )
