import { describe, expect, it, vi } from 'vitest'
import { RECETAS } from '@/lib/recetas/datos'
import { crearRepositorio, FuenteNoDisponible } from '@/lib/recetas/repositorio'
import type { Receta } from '@/lib/recetas/tipos'

const dos = RECETAS.slice(0, 2) as Receta[]

function fuente(respuestas: Array<Receta[] | Error>) {
  let i = 0
  return {
    nombre: 'firestore' as const,
    todas: vi.fn(async () => {
      const r = respuestas[Math.min(i++, respuestas.length - 1)]
      if (r instanceof Error) throw r
      return r
    }),
  }
}

describe('crearRepositorio', () => {
  it('reads from the source once while the cache is fresh', async () => {
    const f = fuente([dos])
    let ahora = 1_000
    const repo = crearRepositorio(f, { ttlMs: 60_000, ahora: () => ahora })
    await repo.todas()
    ahora += 59_000
    expect(await repo.todas()).toEqual(dos)
    expect(f.todas).toHaveBeenCalledTimes(1)
  })

  it('reads again after the cache expires', async () => {
    const f = fuente([dos, [dos[0]]])
    let ahora = 0
    const repo = crearRepositorio(f, { ttlMs: 1_000, ahora: () => ahora })
    await repo.todas()
    ahora = 1_001
    expect(await repo.todas()).toEqual([dos[0]])
    expect(f.todas).toHaveBeenCalledTimes(2)
  })

  it('serves the stale copy when the source fails after a good read', async () => {
    const f = fuente([dos, new Error('boom')])
    let ahora = 0
    const repo = crearRepositorio(f, { ttlMs: 1_000, ahora: () => ahora })
    await repo.todas()
    ahora = 5_000
    expect(await repo.todas()).toEqual(dos)
    expect(repo.estado().obsoleto).toBe(true)
  })

  it('throws FuenteNoDisponible when the source fails and there is no copy', async () => {
    const repo = crearRepositorio(fuente([new Error('boom')]), { ttlMs: 1_000, ahora: () => 0 })
    await expect(repo.todas()).rejects.toBeInstanceOf(FuenteNoDisponible)
  })

  it('shares one in-flight read between concurrent callers', async () => {
    const f = fuente([dos])
    const repo = crearRepositorio(f, { ttlMs: 1_000, ahora: () => 0 })
    await Promise.all([repo.todas(), repo.todas(), repo.todas()])
    expect(f.todas).toHaveBeenCalledTimes(1)
  })

  it('finds a recipe by id and returns null when it does not exist', async () => {
    const repo = crearRepositorio(fuente([dos]), { ttlMs: 1_000, ahora: () => 0 })
    expect(await repo.porId(dos[1].id)).toEqual(dos[1])
    expect(await repo.porId('pizza')).toBeNull()
  })

  it('reports the source name and recipe count', async () => {
    const repo = crearRepositorio(fuente([dos]), { ttlMs: 1_000, ahora: () => 0 })
    await repo.todas()
    expect(repo.estado()).toMatchObject({ fuente: 'firestore', recetas: 2, obsoleto: false })
  })
})
