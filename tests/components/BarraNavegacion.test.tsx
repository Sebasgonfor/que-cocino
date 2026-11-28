// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BarraNavegacion } from '@/components/BarraNavegacion'

let ruta = '/'
vi.mock('next/navigation', () => ({ usePathname: () => ruta }))

beforeEach(() => {
  localStorage.clear()
  ruta = '/'
})
afterEach(cleanup)

describe('BarraNavegacion', () => {
  it('has a real link per section and no disabled placeholders', () => {
    render(<BarraNavegacion />)
    const href = (n: string) => screen.getByRole('link', { name: new RegExp(`^${n}`) }).getAttribute('href')
    expect([href('Recetas'), href('Despensa'), href('Favoritas'), href('Compras')]).toEqual(['/', '/despensa', '/favoritas', '/compras'])
    expect(document.querySelector('[aria-disabled="true"]')).toBeNull()
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it.each([
    ['/', 'Recetas'],
    ['/despensa', 'Despensa'],
    ['/favoritas', 'Favoritas'],
    ['/compras', 'Compras'],
  ])('marks %s as the current page', (r, nombre) => {
    ruta = r
    render(<BarraNavegacion />)
    const actuales = screen.getAllByRole('link').filter(l => l.getAttribute('aria-current') === 'page')
    expect(actuales).toHaveLength(1)
    expect(actuales[0].textContent).toContain(nombre)
  })

  it('shows the pending count on Compras', () => {
    localStorage.setItem('quecocino:compras', JSON.stringify([{ nombre: 'Arroz', comprado: false }, { nombre: 'Sal', comprado: false }, { nombre: 'Leche', comprado: true }]))
    render(<BarraNavegacion />)
    expect(screen.getByRole('link', { name: 'Compras, 2 pendientes' })).toBeTruthy()
  })
})
