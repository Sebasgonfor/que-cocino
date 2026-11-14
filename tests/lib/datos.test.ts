import { describe, expect, it } from 'vitest'
import { listarIngredientes, RECETAS } from '@/lib/recetas/datos'
import { esBasico } from '@/lib/recetas/normalizar'

const CATEGORIAS = ['desayuno', 'almuerzo', 'cena', 'postre', 'snack']

describe('recipe dataset', () => {
  it('offers a wide catalog', () => {
    expect(RECETAS.length).toBeGreaterThanOrEqual(40)
    expect(listarIngredientes().length).toBeGreaterThanOrEqual(55)
  })

  it('keeps every recipe well formed', () => {
    const ids = RECETAS.map(r => r.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const r of RECETAS) {
      expect(r.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(CATEGORIAS).toContain(r.categoria)
      expect(r.tiempo).toBeGreaterThan(0)
      expect(r.porciones).toBeGreaterThan(0)
      expect(r.pasos.length).toBeGreaterThanOrEqual(2)
      expect(r.ingredientes.some(g => !g.opcional && !esBasico(g.nombre))).toBe(true)
      expect(new Set(r.ingredientes.map(g => g.nombre)).size).toBe(r.ingredientes.length)
    }
  })
})
