import { RECETAS } from './datos'
import { crearFuenteFirestore } from './fuentes/firestore'
import type { Receta } from './tipos'

export type NombreFuente = 'firestore' | 'json'
export type Fuente = { nombre: NombreFuente; todas(): Promise<Receta[]> }
export type EstadoRepositorio = { fuente: NombreFuente; recetas: number; obsoleto: boolean }

export class FuenteNoDisponible extends Error {
  constructor(causa?: unknown) {
    super('La fuente de datos no responde.', { cause: causa })
    this.name = 'FuenteNoDisponible'
  }
}

type Opciones = { ttlMs: number; ahora?: () => number }

/**
 * Reads the catalog through a small cache so a burst of requests costs one database read.
 * If the source fails after at least one good read, the last copy is served (and flagged stale)
 * instead of failing every request.
 */
export function crearRepositorio(fuente: Fuente, { ttlMs, ahora = Date.now }: Opciones) {
  let copia: Receta[] | null = null
  let leidoEn = 0
  let obsoleto = false
  let enCurso: Promise<Receta[]> | null = null

  async function refrescar(): Promise<Receta[]> {
    try {
      copia = await fuente.todas()
      leidoEn = ahora()
      obsoleto = false
      return copia
    } catch (e) {
      if (copia) {
        obsoleto = true
        return copia
      }
      throw new FuenteNoDisponible(e)
    } finally {
      enCurso = null
    }
  }

  async function todas(): Promise<Receta[]> {
    if (copia && ahora() - leidoEn < ttlMs) return copia
    enCurso ??= refrescar()
    return enCurso
  }

  return {
    todas,
    porId: async (id: string) => (await todas()).find(r => r.id === id) ?? null,
    estado: (): EstadoRepositorio => ({ fuente: fuente.nombre, recetas: copia?.length ?? 0, obsoleto }),
  }
}

const fuenteJson: Fuente = { nombre: 'json', todas: async () => [...RECETAS] }

// Without credentials (local dev, CI, unit tests) the bundled JSON is the source.
export const repositorio = crearRepositorio(crearFuenteFirestore() ?? fuenteJson, { ttlMs: 60_000 })
