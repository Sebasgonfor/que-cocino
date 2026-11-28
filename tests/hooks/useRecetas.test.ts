// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRecetas } from '@/hooks/useRecetas'

type Pendiente = { url: string; init?: RequestInit; resolver: (r: Response) => void }
let pendientes: Pendiente[]

const respuesta = (ids: string[], status = 200) =>
  new Response(JSON.stringify(status === 200 ? { total: ids.length, resultados: ids.map(id => ({ id })) } : { error: { codigo: 'X', mensaje: 'x' } }), { status })

beforeEach(() => {
  vi.useFakeTimers()
  pendientes = []
  vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => new Promise<Response>(resolver => pendientes.push({ url, init, resolver }))))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const avanzar = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
const resolver = (i: number, r: Response) => act(async () => { pendientes[i].resolver(r) })

describe('useRecetas', () => {
  it('asks the API right away on the first render', async () => {
    renderHook(() => useRecetas(['huevo']))
    await avanzar(0)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(decodeURIComponent(pendientes[0].url)).toContain('ingredientes=huevo')
  })

  it('waits 250 ms after a change before asking again', async () => {
    const { rerender } = renderHook(({ v }) => useRecetas(v), { initialProps: { v: ['huevo'] } })
    await avanzar(0)
    rerender({ v: ['arroz'] })
    await avanzar(200)
    expect(fetch).toHaveBeenCalledTimes(1)
    await avanzar(60)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(decodeURIComponent(pendientes[1].url)).toContain('ingredientes=arroz')
  })

  it('only asks once for fast consecutive changes', async () => {
    const { rerender } = renderHook(({ v }) => useRecetas(v), { initialProps: { v: ['huevo'] } })
    await avanzar(0)
    rerender({ v: ['huevo', 'arroz'] })
    await avanzar(100)
    rerender({ v: ['huevo', 'arroz', 'tomate'] })
    await avanzar(260)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(decodeURIComponent(pendientes[1].url)).toContain('ingredientes=huevo,arroz,tomate')
  })

  it('goes from cargando to listo with the results', async () => {
    const { result } = renderHook(() => useRecetas(['huevo']))
    expect(result.current.estado).toBe('cargando')
    await avanzar(260)
    await resolver(0, respuesta(['arroz-con-huevo']))
    expect(result.current.estado).toBe('listo')
    expect(result.current.resultados.map(r => r.id)).toEqual(['arroz-con-huevo'])
    expect(result.current.actualizando).toBe(false)
  })

  it('aborts the previous request and ignores its late answer', async () => {
    const { result, rerender } = renderHook(({ v }) => useRecetas(v), { initialProps: { v: ['huevo'] } })
    await avanzar(260)
    rerender({ v: ['arroz'] })
    expect(pendientes[0].init?.signal?.aborted).toBe(true)
    await avanzar(260)
    await resolver(1, respuesta(['nuevo']))
    await resolver(0, respuesta(['viejo']))
    expect(result.current.resultados.map(r => r.id)).toEqual(['nuevo'])
  })

  it('keeps old results while refreshing and flags actualizando', async () => {
    const { result, rerender } = renderHook(({ v }) => useRecetas(v), { initialProps: { v: ['huevo'] } })
    await avanzar(260)
    await resolver(0, respuesta(['a']))
    rerender({ v: ['arroz'] })
    await avanzar(260)
    expect(result.current.estado).toBe('listo')
    expect(result.current.actualizando).toBe(true)
    expect(result.current.resultados.map(r => r.id)).toEqual(['a'])
  })

  it('reports an HTTP error and recovers with reintentar', async () => {
    const { result } = renderHook(() => useRecetas(['huevo']))
    await avanzar(260)
    await resolver(0, respuesta([], 500))
    expect(result.current.estado).toBe('error')
    act(() => result.current.reintentar())
    await avanzar(260)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(result.current.estado).toBe('cargando')
    await resolver(1, respuesta(['ok']))
    expect(result.current.estado).toBe('listo')
  })

  it('reports a network failure as error', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))))
    const { result } = renderHook(() => useRecetas(['huevo']))
    await avanzar(260)
    expect(result.current.estado).toBe('error')
  })
})

describe('useRecetas filters', () => {
  it('adds categoria and tiempoMax to the request when they are set', async () => {
    renderHook(() => useRecetas(['huevo'], { categoria: 'postre', tiempoMax: 30 }))
    await avanzar(0)
    const url = decodeURIComponent(pendientes[0].url)
    expect(url).toContain('ingredientes=huevo')
    expect(url).toContain('categoria=postre')
    expect(url).toContain('tiempoMax=30')
  })

  it('omits filters that are not set', async () => {
    renderHook(() => useRecetas(['huevo']))
    await avanzar(0)
    expect(pendientes[0].url).not.toContain('categoria')
    expect(pendientes[0].url).not.toContain('tiempoMax')
  })

  it('asks again, debounced, when a filter changes', async () => {
    const { rerender } = renderHook(({ f }) => useRecetas(['huevo'], f), { initialProps: { f: {} as { categoria?: 'cena' } } })
    await avanzar(0)
    rerender({ f: { categoria: 'cena' } })
    await avanzar(260)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(decodeURIComponent(pendientes[1].url)).toContain('categoria=cena')
  })
})
