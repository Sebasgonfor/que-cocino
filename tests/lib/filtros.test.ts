import { describe, expect, it } from 'vitest'
import { RECETAS } from '@/lib/recetas/datos'
import { filtrar, leerFiltros } from '@/lib/recetas/filtros'

const leer = (qs: string) => leerFiltros(new URLSearchParams(qs))

describe('leerFiltros', () => {
  it('returns no filters when the query is empty', () => {
    expect(leer('')).toEqual({ ok: true, filtros: {} })
  })

  it('reads categoria, tiempoMax and dificultad, ignoring case and spaces', () => {
    expect(leer('categoria=%20Postre&tiempoMax=30&dificultad=FACIL')).toEqual({
      ok: true,
      filtros: { categoria: 'postre', tiempoMax: 30, dificultad: 'facil' },
    })
  })

  it('treats empty values as absent', () => {
    expect(leer('categoria=&tiempoMax=&dificultad=')).toEqual({ ok: true, filtros: {} })
  })

  it.each([
    ['categoria=pizza', /categoria/],
    ['tiempoMax=abc', /tiempoMax/],
    ['tiempoMax=0', /tiempoMax/],
    ['tiempoMax=-5', /tiempoMax/],
    ['tiempoMax=1.5', /tiempoMax/],
    ['tiempoMax=99999', /tiempoMax/],
    ['dificultad=experta', /dificultad/],
  ])('rejects %s with a message that names the parameter', (qs, nombre) => {
    const r = leer(qs)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.mensaje).toMatch(nombre)
  })
})

describe('filtrar', () => {
  it('keeps only the requested category', () => {
    const postres = filtrar(RECETAS, { categoria: 'postre' })
    expect(postres.length).toBeGreaterThan(0)
    expect(postres.every(r => r.categoria === 'postre')).toBe(true)
  })

  it('keeps recipes up to and including tiempoMax', () => {
    const rapidas = filtrar(RECETAS, { tiempoMax: 15 })
    expect(rapidas.length).toBeGreaterThan(0)
    expect(rapidas.every(r => r.tiempo <= 15)).toBe(true)
    expect(rapidas.some(r => r.tiempo === 15)).toBe(true)
  })

  it('combines every filter', () => {
    const lista = filtrar(RECETAS, { categoria: 'almuerzo', tiempoMax: 30, dificultad: 'facil' })
    expect(lista.every(r => r.categoria === 'almuerzo' && r.tiempo <= 30 && r.dificultad === 'facil')).toBe(true)
  })

  it('returns everything without filters and never mutates the input', () => {
    const copia = [...RECETAS]
    expect(filtrar(RECETAS, {})).toHaveLength(RECETAS.length)
    expect(RECETAS).toEqual(copia)
  })
})
