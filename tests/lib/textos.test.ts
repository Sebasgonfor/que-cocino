import { describe, expect, it } from 'vitest'
import { faltanCorto, faltanCuenta } from '@/lib/recetas/textos'

describe('Spanish plural copy', () => {
  it('counts missing ingredients with the right verb', () => {
    expect(faltanCuenta(1)).toBe('te falta 1')
    expect(faltanCuenta(2)).toBe('te faltan 2')
  })

  it('lists missing ingredients with the right verb', () => {
    expect(faltanCorto(['Cebolla larga'])).toBe('Falta cebolla larga')
    expect(faltanCorto(['Papa', 'Cebolla'])).toBe('Faltan papa, cebolla')
  })
})

describe('porciones', () => {
  it('uses singular for one serving', async () => {
    const { porciones } = await import('@/lib/recetas/textos')
    expect(porciones(1)).toBe('1 porción')
    expect(porciones(4)).toBe('4 porciones')
  })
})
