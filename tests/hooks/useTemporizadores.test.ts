// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTemporizadores } from '@/hooks/useTemporizadores'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const nuevo = (id = 'a', total = 180) => ({ id, etiqueta: 'Sofrito', paso: 1, total })
const avanzar = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
const por = (r: { current: ReturnType<typeof useTemporizadores> }, id = 'a') => r.current.temporizadores.find(t => t.id === id)!

describe('useTemporizadores', () => {
  it('creates a timer ready to start and does not tick', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    expect(por(result)).toMatchObject({ estado: 'listo', restante: 180, total: 180, paso: 1, etiqueta: 'Sofrito' })
    avanzar(5000)
    expect(por(result).restante).toBe(180)
  })

  it('creating an existing id keeps its state', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.iniciar('a'))
    avanzar(10_000)
    act(() => result.current.crear(nuevo()))
    expect(por(result)).toMatchObject({ estado: 'corriendo', restante: 170 })
  })

  it('counts down from timestamps', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.iniciar('a'))
    avanzar(30_000)
    expect(por(result)).toMatchObject({ estado: 'corriendo', restante: 150 })
  })

  it('pause keeps the remaining time and resume continues from it', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.iniciar('a'))
    avanzar(60_000)
    act(() => result.current.pausar('a'))
    avanzar(30_000)
    expect(por(result)).toMatchObject({ estado: 'pausado', restante: 120 })
    act(() => result.current.alternar('a'))
    avanzar(20_000)
    expect(por(result)).toMatchObject({ estado: 'corriendo', restante: 100 })
  })

  it('sumar adds seconds while running and while paused', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.iniciar('a'))
    avanzar(10_000)
    act(() => result.current.sumar('a', 60))
    expect(por(result)).toMatchObject({ restante: 230, total: 240 })
    act(() => result.current.pausar('a'))
    act(() => result.current.sumar('a', 60))
    expect(por(result).restante).toBe(290)
  })

  it('reiniciar returns to the original duration, ready', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.iniciar('a'))
    act(() => result.current.sumar('a', 60))
    avanzar(50_000)
    act(() => result.current.reiniciar('a'))
    expect(por(result)).toMatchObject({ estado: 'listo', restante: 180, total: 180 })
  })

  it('finishes once, at zero, and calls alTerminar once', () => {
    const alTerminar = vi.fn()
    const { result } = renderHook(() => useTemporizadores(alTerminar))
    act(() => result.current.crear(nuevo('a', 5)))
    act(() => result.current.iniciar('a'))
    avanzar(4_000)
    expect(alTerminar).not.toHaveBeenCalled()
    avanzar(1_000)
    expect(por(result)).toMatchObject({ estado: 'terminado', restante: 0 })
    avanzar(30_000)
    expect(alTerminar).toHaveBeenCalledTimes(1)
    expect(alTerminar.mock.calls[0][0]).toMatchObject({ id: 'a', etiqueta: 'Sofrito' })
  })

  it('runs several timers independently', () => {
    const alTerminar = vi.fn()
    const { result } = renderHook(() => useTemporizadores(alTerminar))
    act(() => {
      result.current.crear(nuevo('a', 10))
      result.current.crear({ id: 'b', etiqueta: 'Arroz', paso: 2, total: 60 })
    })
    act(() => {
      result.current.iniciar('a')
      result.current.iniciar('b')
    })
    avanzar(10_000)
    expect(por(result, 'a').estado).toBe('terminado')
    expect(por(result, 'b')).toMatchObject({ estado: 'corriendo', restante: 50 })
    act(() => result.current.pausar('b'))
    expect(por(result, 'a').estado).toBe('terminado')
    expect(alTerminar).toHaveBeenCalledTimes(1)
  })

  it('quitar removes a timer', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.quitar('a'))
    expect(result.current.temporizadores).toEqual([])
  })

  it('stops ticking when nothing runs', () => {
    const { result } = renderHook(() => useTemporizadores())
    act(() => result.current.crear(nuevo()))
    act(() => result.current.iniciar('a'))
    act(() => result.current.pausar('a'))
    expect(vi.getTimerCount()).toBe(0)
  })
})
