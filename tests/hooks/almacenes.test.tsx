// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useCompras } from '@/hooks/useCompras'
import { useDespensa } from '@/hooks/useDespensa'
import { useFavoritas } from '@/hooks/useFavoritas'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('useFavoritas', () => {
  it('toggles an id and reports membership', () => {
    const { result } = renderHook(() => useFavoritas())
    expect(result.current.estaEn('a')).toBe(false)
    act(() => result.current.alternar('a'))
    expect(result.current.estaEn('a')).toBe(true)
    act(() => result.current.alternar('a'))
    expect(result.current.ids).toEqual([])
  })

  it('updates every mounted consumer in the same tab', () => {
    const uno = renderHook(() => useFavoritas())
    const dos = renderHook(() => useFavoritas())
    act(() => uno.result.current.alternar('a'))
    expect(dos.result.current.estaEn('a')).toBe(true)
  })

  it('keeps a stable snapshot between renders (no loop)', () => {
    const { result, rerender } = renderHook(() => useFavoritas())
    const antes = result.current.ids
    rerender()
    expect(result.current.ids).toBe(antes)
  })
})

describe('useDespensa', () => {
  it('adds without duplicates (accent/case/plural insensitive) and removes', () => {
    const { result } = renderHook(() => useDespensa())
    act(() => result.current.agregar(['Huevo', 'huevos', 'Limón', 'limon']))
    expect(result.current.nombres).toEqual(['Huevo', 'Limón'])
    act(() => result.current.quitar('Huevo'))
    expect(result.current.nombres).toEqual(['Limón'])
  })

  it('replaces the whole list with set', () => {
    const { result } = renderHook(() => useDespensa())
    act(() => result.current.set(['Arroz', 'Tomate']))
    expect(result.current.nombres).toEqual(['Arroz', 'Tomate'])
  })
})

describe('useCompras', () => {
  it('adds many, merges duplicates and returns the count', () => {
    const { result } = renderHook(() => useCompras())
    let n = 0
    act(() => {
      n = result.current.agregar([{ nombre: 'Arroz', recetaId: 'a' }, { nombre: 'arroz', recetaId: 'a' }, { nombre: 'Sal' }])
    })
    expect(n).toBe(2)
    act(() => {
      n = result.current.agregar([{ nombre: 'Arroz', recetaId: 'a' }])
    })
    expect(n).toBe(0)
    expect(result.current.items).toHaveLength(2)
    expect(result.current.pendientes).toBe(2)
  })

  it('toggles, removes and clears bought items', () => {
    const { result } = renderHook(() => useCompras())
    act(() => void result.current.agregar([{ nombre: 'Arroz' }, { nombre: 'Sal' }, { nombre: 'Leche' }]))
    act(() => result.current.alternar('Arroz'))
    act(() => result.current.alternar('Sal'))
    expect(result.current.pendientes).toBe(1)
    act(() => result.current.quitar('Leche'))
    act(() => result.current.limpiarComprados())
    expect(result.current.items).toEqual([])
  })

  it('moves bought items to the pantry and removes them from the list', () => {
    const compras = renderHook(() => useCompras())
    const despensa = renderHook(() => useDespensa())
    act(() => void compras.result.current.agregar([{ nombre: 'Arroz' }, { nombre: 'Leche' }]))
    act(() => compras.result.current.alternar('Arroz'))
    act(() => compras.result.current.pasarCompradosADespensa())
    expect(despensa.result.current.nombres).toEqual(['Arroz'])
    expect(compras.result.current.items.map(i => i.nombre)).toEqual(['Leche'])
  })
})
