// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PantallaDespensa } from '@/components/PantallaDespensa'
import { PantallaRecetas } from '@/components/PantallaRecetas'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))

const respuesta = (url: string) => {
  if (url.startsWith('/api/ingredientes')) return []
  if (url.startsWith('/api/categorias')) return []
  return { total: 0, resultados: [] }
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(JSON.stringify(respuesta(String(url))))))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('PantallaDespensa', () => {
  it('explains how it works and hides the cook button when empty', async () => {
    render(<PantallaDespensa />)
    expect(await screen.findByText('Tu despensa está vacía')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Ver qué puedo cocinar' })).toBeNull()
  })

  it('saves ingredients and links to the home with them', async () => {
    render(<PantallaDespensa />)
    const input = await screen.findByRole('combobox')
    await userEvent.type(input, 'Arroz{Enter}')
    await userEvent.type(input, 'Huevo{Enter}')
    expect(JSON.parse(localStorage.getItem('quecocino:despensa')!)).toEqual(['Arroz', 'Huevo'])
    const enlace = screen.getByRole('link', { name: 'Ver qué puedo cocinar' })
    expect(new URL(enlace.getAttribute('href')!, 'http://x').searchParams.get('ingredientes')).toBe('Arroz,Huevo')
    expect(screen.queryByText('Tu despensa está vacía')).toBeNull()
  })

  it('shows the saved items after a reload', async () => {
    localStorage.setItem('quecocino:despensa', JSON.stringify(['Tomate']))
    render(<PantallaDespensa />)
    expect(await screen.findByRole('button', { name: 'Quitar Tomate' })).toBeTruthy()
  })
})

describe('PantallaRecetas: Usar mi despensa', () => {
  it('is absent when the pantry is empty', async () => {
    render(<PantallaRecetas />)
    await screen.findByRole('combobox')
    expect(screen.queryByRole('button', { name: /Usar mi despensa/ })).toBeNull()
  })

  it('fills the chips from the pantry and then disappears', async () => {
    localStorage.setItem('quecocino:despensa', JSON.stringify(['Arroz', 'Huevo']))
    render(<PantallaRecetas />)
    await userEvent.click(await screen.findByRole('button', { name: /Usar mi despensa/ }))
    expect(screen.getAllByRole('button', { name: 'Quitar Arroz' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: 'Quitar Huevo' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: /Usar mi despensa/ })).toBeNull()
  })
})
