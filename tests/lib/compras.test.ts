import { describe, expect, it } from 'vitest'
import { agregarCompras, validarCompras, type ItemCompra } from '@/lib/almacen/compras'

const item = (nombre: string, extra: Partial<ItemCompra> = {}): ItemCompra => ({ nombre, comprado: false, ...extra })

describe('agregarCompras', () => {
  it('adds new items and reports how many changed', () => {
    const r = agregarCompras([], [{ nombre: 'Arroz', cantidad: '1 taza', recetaId: 'a' }, { nombre: 'Huevo' }])
    expect(r.cambiados).toBe(2)
    expect(r.items).toEqual([item('Arroz', { cantidad: '1 taza', recetaId: 'a' }), item('Huevo')])
  })

  it('merges duplicates ignoring case and accents', () => {
    const r = agregarCompras([item('Limón')], [{ nombre: 'limon' }, { nombre: 'LIMÓN' }])
    expect(r.items).toHaveLength(1)
  })

  it('is idempotent for the same recipe', () => {
    const una = agregarCompras([], [{ nombre: 'Arroz', cantidad: '1 taza', recetaId: 'a' }])
    const dos = agregarCompras(una.items, [{ nombre: 'Arroz', cantidad: '1 taza', recetaId: 'a' }])
    expect(dos.cambiados).toBe(0)
    expect(dos.items).toEqual(una.items)
  })

  it('joins quantities from different recipes and reopens a bought item', () => {
    const r = agregarCompras([item('Arroz', { cantidad: '1 taza', recetaId: 'a', comprado: true })], [{ nombre: 'arroz', cantidad: '2 tazas', recetaId: 'b' }])
    expect(r.cambiados).toBe(1)
    expect(r.items).toEqual([item('Arroz', { cantidad: '1 taza + 2 tazas', recetaId: 'a' })])
  })

  it('merges duplicates inside the same batch', () => {
    expect(agregarCompras([], [{ nombre: 'Sal' }, { nombre: 'sal' }]).items).toHaveLength(1)
  })
})

describe('validarCompras', () => {
  it('keeps valid items and drops malformed ones', () => {
    const r = validarCompras([item('Arroz'), { nombre: 3 }, null, { nombre: ' ', comprado: false }, { nombre: 'Sal', comprado: 'sí' }])
    expect(r).toEqual([item('Arroz')])
  })
  it('rejects non-arrays', () => {
    expect(validarCompras({})).toBeNull()
  })
})
