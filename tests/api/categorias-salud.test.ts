import { describe, expect, it } from 'vitest'
import { GET as categorias } from '@/app/api/categorias/route'
import { GET as salud } from '@/app/api/salud/route'
import { GET as listar } from '@/app/api/recetas/route'
import { RECETAS } from '@/lib/recetas/datos'

const pedir = (qs: string) => listar(new Request(`http://localhost/api/recetas${qs}`))

describe('GET /api/categorias', () => {
  it('lists the five categories with their label and recipe count', async () => {
    const res = await categorias()
    expect(res.status).toBe(200)
    const lista: Array<{ id: string; nombre: string; total: number }> = await res.json()
    expect(lista.map(c => c.id)).toEqual(['desayuno', 'almuerzo', 'cena', 'postre', 'snack'])
    expect(lista[0]).toMatchObject({ nombre: 'Desayuno' })
    expect(lista.reduce((s, c) => s + c.total, 0)).toBe(RECETAS.length)
  })
})

describe('GET /api/salud', () => {
  it('reports ok, the data source and the recipe count', async () => {
    const res = await salud()
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body).toMatchObject({ estado: 'ok', recetas: RECETAS.length })
    expect(['firestore', 'json']).toContain(body.fuente)
    expect(typeof body.hora).toBe('string')
  })

  it('is never cached by clients', async () => {
    expect((await salud()).headers.get('cache-control')).toContain('no-store')
  })
})

describe('GET /api/recetas filters', () => {
  it('filters by category', async () => {
    const body = await (await pedir('?categoria=postre')).json()
    expect(body.total).toBeGreaterThan(0)
    expect(body.resultados.every((r: { categoria: string }) => r.categoria === 'postre')).toBe(true)
  })

  it('filters by max time and keeps the ranking by coincidencia', async () => {
    const body = await (await pedir('?ingredientes=huevo,arroz&tiempoMax=20')).json()
    expect(body.resultados.every((r: { tiempo: number }) => r.tiempo <= 20)).toBe(true)
    const pct = body.resultados.map((r: { coincidencia: number }) => r.coincidencia)
    expect([...pct].sort((a, b) => b - a)).toEqual(pct)
  })

  it('returns an empty list, not an error, when nothing matches', async () => {
    const res = await pedir('?categoria=postre&tiempoMax=1')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ total: 0, resultados: [] })
  })

  it('answers 400 PARAMETRO_INVALIDO for a bad filter', async () => {
    const res = await pedir('?categoria=pizza')
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error.codigo).toBe('PARAMETRO_INVALIDO')
    expect(body.error.mensaje).toMatch(/categoria/)
  })
})
