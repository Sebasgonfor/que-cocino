// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FiltrosRecetas } from '@/components/FiltrosRecetas'

const CATEGORIAS = [
  { id: 'desayuno', nombre: 'Desayuno', total: 10 },
  { id: 'postre', nombre: 'Postre', total: 4 },
]

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(CATEGORIAS))))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('FiltrosRecetas', () => {
  it('shows the categories returned by the API and the time options', async () => {
    render(<FiltrosRecetas filtros={{}} onCambiar={() => {}} />)
    expect(await screen.findByRole('button', { name: 'Postre' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Desayuno' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Hasta 15 min' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Hasta 30 min' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Hasta 1 h' })).toBeTruthy()
  })

  it('falls back to the known categories when the API fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    render(<FiltrosRecetas filtros={{}} onCambiar={() => {}} />)
    expect(await screen.findByRole('button', { name: 'Snack' })).toBeTruthy()
  })

  it('selects a category and keeps the other filters', async () => {
    const onCambiar = vi.fn()
    render(<FiltrosRecetas filtros={{ tiempoMax: 30 }} onCambiar={onCambiar} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Postre' }))
    expect(onCambiar).toHaveBeenCalledWith({ tiempoMax: 30, categoria: 'postre' })
  })

  it('clears a filter when its active chip is pressed again', async () => {
    const onCambiar = vi.fn()
    render(<FiltrosRecetas filtros={{ categoria: 'postre' }} onCambiar={onCambiar} />)
    const chip = await screen.findByRole('button', { name: 'Postre' })
    expect(chip.getAttribute('aria-pressed')).toBe('true')
    await userEvent.click(chip)
    expect(onCambiar).toHaveBeenCalledWith({})
  })

  it('offers "Limpiar filtros" only when something is active', async () => {
    const onCambiar = vi.fn()
    const { rerender } = render(<FiltrosRecetas filtros={{}} onCambiar={onCambiar} />)
    await screen.findByRole('button', { name: 'Postre' })
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).toBeNull()
    rerender(<FiltrosRecetas filtros={{ tiempoMax: 15 }} onCambiar={onCambiar} />)
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(onCambiar).toHaveBeenCalledWith({}))
  })
})
