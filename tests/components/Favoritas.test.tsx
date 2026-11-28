// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BotonFavorita } from '@/components/BotonFavorita'
import { DetalleReceta } from '@/components/DetalleReceta'
import { PantallaFavoritas } from '@/components/PantallaFavoritas'
import { RecetaDestacada } from '@/components/RecetaDestacada'
import { TarjetaReceta } from '@/components/TarjetaReceta'
import { RECETAS } from '@/lib/recetas/datos'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/favoritas',
  useSearchParams: () => new URLSearchParams(),
}))

const [a, b] = RECETAS
const resultado = (r: (typeof RECETAS)[number]) => ({ ...r, coincidencia: null, faltan: [] })

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('BotonFavorita', () => {
  it('toggles aria-pressed, the label and the stored list', async () => {
    render(<BotonFavorita id={a.id} />)
    const boton = screen.getByRole('button', { name: 'Guardar en favoritas' })
    expect(boton.getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(boton)
    const activo = screen.getByRole('button', { name: 'Quitar de favoritas' })
    expect(activo.getAttribute('aria-pressed')).toBe('true')
    expect(JSON.parse(localStorage.getItem('quecocino:favoritas')!)).toEqual([a.id])
    await userEvent.click(activo)
    expect(screen.getByRole('button', { name: 'Guardar en favoritas' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('names the recipe when it is used on a card', () => {
    render(<BotonFavorita id={a.id} nombre={a.nombre} />)
    expect(screen.getByRole('button', { name: `Guardar ${a.nombre} en favoritas` })).toBeTruthy()
  })
})

describe('cards', () => {
  it.each([
    ['TarjetaReceta', (f: () => void) => <TarjetaReceta receta={resultado(a)} onAbrir={f} />],
    ['RecetaDestacada', (f: () => void) => <RecetaDestacada receta={resultado(a)} onAbrir={f} />],
  ])('%s: the heart does not open the recipe and no button is nested', async (_n, ver) => {
    const onAbrir = vi.fn()
    const { container } = render(ver(onAbrir))
    await userEvent.click(screen.getByRole('button', { name: `Guardar ${a.nombre} en favoritas` }))
    expect(onAbrir).not.toHaveBeenCalled()
    expect(container.querySelector('button button')).toBeNull()
    await userEvent.click(container.querySelector('[data-receta]')!)
    expect(onAbrir).toHaveBeenCalledWith(a.id)
  })
})

describe('DetalleReceta', () => {
  it('has a working favorite toggle and no placeholder buttons', async () => {
    render(<DetalleReceta receta={a} ingredientes={[]} onCerrar={() => {}} onEmpezar={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Guardar en favoritas' }))
    expect(screen.getByRole('button', { name: 'Quitar de favoritas' }).getAttribute('aria-pressed')).toBe('true')
    expect(document.querySelector('[aria-disabled="true"]')).toBeNull()
    expect(screen.queryByText(/Llega en la/)).toBeNull()
  })
})

describe('PantallaFavoritas', () => {
  it('shows the empty state with a link to the recipes when there are no favorites', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<PantallaFavoritas />)
    const vacio = (await screen.findByText('Aún no tienes favoritas')).closest('[role="status"]') as HTMLElement
    expect(vacio).toBeTruthy()
    expect(within(vacio).getByRole('link', { name: /recetas/i }).getAttribute('href')).toBe('/')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fetches the saved ids and lists the cards', async () => {
    localStorage.setItem('quecocino:favoritas', JSON.stringify([a.id, b.id]))
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ total: 2, resultados: [resultado(a), resultado(b)] })))
    vi.stubGlobal('fetch', fetchMock)
    render(<PantallaFavoritas />)
    expect(await screen.findByText(a.nombre)).toBeTruthy()
    expect(screen.getByText(b.nombre)).toBeTruthy()
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toContain(`ids=${encodeURIComponent(`${a.id},${b.id}`)}`)
  })

  it('removes a card when its heart is unpressed', async () => {
    localStorage.setItem('quecocino:favoritas', JSON.stringify([a.id, b.id]))
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ total: 2, resultados: [resultado(a), resultado(b)] }))))
    render(<PantallaFavoritas />)
    await userEvent.click(await screen.findByRole('button', { name: `Quitar ${a.nombre} de favoritas` }))
    await waitFor(() => expect(screen.queryByText(a.nombre)).toBeNull())
    expect(screen.getByText(b.nombre)).toBeTruthy()
  })

  it('shows an error with retry when the request fails', async () => {
    localStorage.setItem('quecocino:favoritas', JSON.stringify([a.id]))
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(new Response(JSON.stringify({ total: 1, resultados: [resultado(a)] })))
    vi.stubGlobal('fetch', fetchMock)
    render(<PantallaFavoritas />)
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText(a.nombre)).toBeTruthy()
  })
})
