// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearAlmacen } from '@/lib/almacen/almacen'

const validarLista = (x: unknown): string[] | null => (Array.isArray(x) && x.every(i => typeof i === 'string') ? x : null)
const nuevo = (clave = 'test') => crearAlmacen<string[]>(clave, [], validarLista)

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('crearAlmacen', () => {
  it('returns the empty value when nothing is stored', () => {
    const vacio: string[] = []
    expect(crearAlmacen('x', vacio, validarLista).leer()).toBe(vacio)
  })

  it('persists a value and reads it back', () => {
    const a = nuevo()
    a.escribir(['uno'])
    expect(JSON.parse(localStorage.getItem('test')!)).toEqual(['uno'])
    expect(nuevo().leer()).toEqual(['uno'])
  })

  it('falls back to the empty value on corrupt JSON or a wrong shape', () => {
    localStorage.setItem('test', '{no json')
    expect(nuevo().leer()).toEqual([])
    localStorage.setItem('test', JSON.stringify({ a: 1 }))
    expect(nuevo().leer()).toEqual([])
  })

  it('keeps the same snapshot identity between reads', () => {
    localStorage.setItem('test', '["a"]')
    const a = nuevo()
    expect(a.leer()).toBe(a.leer())
  })

  it('notifies subscribers on write and stops after unsubscribe', () => {
    const a = nuevo()
    const oyente = vi.fn()
    const baja = a.suscribir(oyente)
    a.escribir(['x'])
    expect(oyente).toHaveBeenCalledTimes(1)
    baja()
    a.escribir(['y'])
    expect(oyente).toHaveBeenCalledTimes(1)
  })

  it('reacts to changes made from another tab (storage event)', () => {
    const a = nuevo()
    const oyente = vi.fn()
    const baja = a.suscribir(oyente)
    localStorage.setItem('test', '["otra pestaña"]')
    window.dispatchEvent(new StorageEvent('storage', { key: 'test' }))
    expect(oyente).toHaveBeenCalled()
    expect(a.leer()).toEqual(['otra pestaña'])
    baja()
  })

  it('ignores storage events for other keys', () => {
    const a = nuevo()
    const oyente = vi.fn()
    const baja = a.suscribir(oyente)
    window.dispatchEvent(new StorageEvent('storage', { key: 'otra' }))
    expect(oyente).not.toHaveBeenCalled()
    baja()
  })

  it('survives unavailable storage: reads empty, writes stay in memory', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    const a = nuevo()
    expect(a.leer()).toEqual([])
    a.escribir(['memoria'])
    expect(a.leer()).toEqual(['memoria'])
  })
})
