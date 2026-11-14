import { describe, expect, it } from 'vitest'
import { buscar } from '@/lib/recetas/coincidencia'
import { RECETAS } from '@/lib/recetas/datos'
import type { Receta } from '@/lib/recetas/tipos'

const receta = (id: string, ingredientes: Receta['ingredientes'], tiempo = 10): Receta => ({
  id, nombre: id, descripcion: '', categoria: 'almuerzo', tiempo, porciones: 1, dificultad: 'facil', imagen: null, ingredientes, pasos: [],
})

describe('buscar (real data)', () => {
  it('ranks by coincidencia and lists what is missing', () => {
    const r = buscar(['huevo', 'arroz', 'tomate'])
    expect(r[0]).toMatchObject({ id: 'arroz-con-huevo', coincidencia: 100, faltan: [] })
    expect(r.find(x => x.id === 'huevos-pericos')).toMatchObject({ coincidencia: 67, faltan: ['Cebolla larga'] })
  })

  it('accepts plurals, uppercase and accents in the input', () => {
    expect(buscar(['HUEVOS', 'Arróz', 'tomates']).map(x => x.id)).toEqual(buscar(['huevo', 'arroz', 'tomate']).map(x => x.id))
  })

  it('matches a word as prefix of a multi-word ingredient', () => {
    expect(buscar(['cebolla']).find(x => x.id === 'huevos-pericos')?.coincidencia).toBe(33)
  })

  it('returns nothing for an unknown ingredient', () => {
    expect(buscar(['quinoa'])).toEqual([])
  })

  it('returns every recipe sorted by time when no ingredients are given', () => {
    const r = buscar([])
    expect(r).toHaveLength(RECETAS.length)
    expect(r.every(x => x.coincidencia === null && x.faltan.length === 0)).toBe(true)
    expect(r.map(x => x.tiempo)).toEqual([...r.map(x => x.tiempo)].sort((a, b) => a - b))
  })

  it('is stable for the same input', () => {
    expect(buscar(['huevo']).map(x => x.id)).toEqual(buscar(['huevo']).map(x => x.id))
  })
})

describe('buscar (rules)', () => {
  const datos = [
    receta('con-basicos', [{ nombre: 'Arroz', cantidad: '' }, { nombre: 'Huevo', cantidad: '' }, { nombre: 'Sal', cantidad: '' }]),
    receta('con-opcional', [{ nombre: 'Arroz', cantidad: '' }, { nombre: 'Cebolla', cantidad: '', opcional: true }], 5),
    receta('mitad', [{ nombre: 'Arroz', cantidad: '' }, { nombre: 'Leche', cantidad: '' }], 1),
  ]

  it('ignores basics and optional ingredients', () => {
    const r = buscar(['arroz', 'huevo'], datos)
    expect(r.find(x => x.id === 'con-basicos')?.coincidencia).toBe(100)
    expect(r.find(x => x.id === 'con-opcional')?.coincidencia).toBe(100)
  })

  it('breaks ties by fewer missing, then by shorter time', () => {
    expect(buscar(['arroz'], datos).map(x => x.id)).toEqual(['con-opcional', 'mitad', 'con-basicos'])
  })

  it('dedupes the same ingredient written twice', () => {
    expect(buscar(['arroz', 'Arroz', 'ARROZ'], datos)).toEqual(buscar(['arroz'], datos))
  })
})
