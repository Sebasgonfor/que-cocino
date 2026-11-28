import { describe, expect, it } from 'vitest'
import { GET as listar } from '@/app/api/recetas/route'
import { GET as detalle } from '@/app/api/recetas/[id]/route'
import { RECETAS } from '@/lib/recetas/datos'

const pedir = (qs: string) => listar(new Request(`http://localhost/api/recetas${qs}`))
const porId = (id: string) => detalle(new Request(`http://localhost/api/recetas/${id}`), { params: Promise.resolve({ id }) })

describe('GET /api/recetas', () => {
  it('returns matches ranked by coincidencia with a total', async () => {
    const res = await pedir('?ingredientes=huevo,arroz,tomate')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('application/json')
    const body = await res.json()
    expect(body.total).toBe(body.resultados.length)
    expect(body.resultados[0]).toMatchObject({ id: 'arroz-con-huevo', coincidencia: 100 })
  })

  it('cleans empty pieces, spaces and plurals in the query', async () => {
    const sucio = await (await pedir('?ingredientes=,,%20,HUEVOS')).json()
    const limpio = await (await pedir('?ingredientes=huevo')).json()
    expect(sucio).toEqual(limpio)
  })

  it('returns the whole list when ingredientes is missing', async () => {
    const body = await (await pedir('')).json()
    expect(body.total).toBe(RECETAS.length)
  })

  it('rejects an ingredientes value longer than 500 characters', async () => {
    const res = await pedir('?ingredientes=' + 'a'.repeat(501))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error.codigo).toBe('PARAMETRO_INVALIDO')
    expect(typeof body.error.mensaje).toBe('string')
  })

  it('rejects more than 20 ingredients', async () => {
    const res = await pedir('?ingredientes=' + Array.from({ length: 21 }, (_, i) => 'x' + i).join(','))
    expect(res.status).toBe(400)
    expect((await res.json()).error.codigo).toBe('PARAMETRO_INVALIDO')
  })

  it('filters by ids and combines with the other filters', async () => {
    const solo = await (await pedir('?ids=arroz-con-huevo,huevos-pericos')).json()
    expect(solo.resultados.map((r: { id: string }) => r.id).sort()).toEqual(['arroz-con-huevo', 'huevos-pericos'])
    const combinado = await (await pedir('?ids=arroz-con-huevo,huevos-pericos&ingredientes=arroz')).json()
    expect(combinado.resultados.map((r: { id: string }) => r.id)).toEqual(['arroz-con-huevo'])
    expect((await (await pedir('?ids=no-existe')).json()).total).toBe(0)
  })

  it('rejects more than 50 ids or malformed ids', async () => {
    for (const ids of [Array.from({ length: 51 }, (_, i) => 'r' + i).join(','), 'con%20espacio']) {
      const res = await pedir('?ids=' + ids)
      expect(res.status).toBe(400)
      expect((await res.json()).error.codigo).toBe('PARAMETRO_INVALIDO')
    }
  })

  it('answers fast', async () => {
    const t = performance.now()
    await pedir('?ingredientes=huevo,arroz,tomate,cebolla,papa')
    expect(performance.now() - t).toBeLessThan(50)
  })
})

describe('GET /api/recetas/:id', () => {
  it('returns the full recipe', async () => {
    const res = await porId('arroz-con-huevo')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.pasos).toHaveLength(3)
    expect(body.ingredientes.length).toBeGreaterThan(0)
  })

  it('returns 404 in the error format for an unknown id', async () => {
    const res = await porId('pizza')
    expect(res.status).toBe(404)
    expect(res.headers.get('content-type')).toContain('application/json')
    expect(await res.json()).toEqual({ error: { codigo: 'NO_ENCONTRADO', mensaje: "No existe una receta con id 'pizza'." } })
  })
})
