// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DetalleReceta } from '@/components/DetalleReceta'
import { RECETAS } from '@/lib/recetas/datos'

const arrozConHuevo = RECETAS.find(r => r.id === 'arroz-con-huevo')!

afterEach(cleanup)

const fila = (nombre: string) => screen.getByText(nombre, { selector: '[data-ingrediente] *' }).closest('[data-ingrediente]') as HTMLElement

describe('DetalleReceta', () => {
  it('labels each ingredient against the chips', () => {
    render(<DetalleReceta receta={arrozConHuevo} ingredientes={['huevos']} onCerrar={() => {}} onEmpezar={() => {}} />)
    expect(within(fila('Huevo')).getByText('Tienes')).toBeTruthy()
    expect(within(fila('Arroz')).getByText('Te falta')).toBeTruthy()
    expect(within(fila('Cebolla')).getByText('Opcional')).toBeTruthy()
    expect(within(fila('Sal')).getByText('Básico')).toBeTruthy()
    expect(within(fila('Aceite')).getByText('Básico')).toBeTruthy()
  })

  it('shows the steps in order', () => {
    render(<DetalleReceta receta={arrozConHuevo} ingredientes={[]} onCerrar={() => {}} onEmpezar={() => {}} />)
    const pasos = within(screen.getByRole('list', { name: 'Pasos' })).getAllByRole('listitem')
    expect(pasos.map(p => p.textContent)).toEqual(arrozConHuevo.pasos.map((p, i) => `${i + 1}${p}`))
  })

  it('moves focus to the title when it opens', () => {
    render(<DetalleReceta receta={arrozConHuevo} ingredientes={[]} onCerrar={() => {}} onEmpezar={() => {}} />)
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 2, name: 'Arroz con huevo' }))
  })

  it('calls onCerrar on Escape', async () => {
    const onCerrar = vi.fn()
    render(<DetalleReceta receta={arrozConHuevo} ingredientes={[]} onCerrar={onCerrar} onEmpezar={() => {}} />)
    await userEvent.keyboard('{Escape}')
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })

  it('calls onCerrar from the close button', async () => {
    const onCerrar = vi.fn()
    render(<DetalleReceta receta={arrozConHuevo} ingredientes={[]} onCerrar={onCerrar} onEmpezar={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })

  it('calls onEmpezar from "Empezar a cocinar"', async () => {
    const onEmpezar = vi.fn()
    render(<DetalleReceta receta={arrozConHuevo} ingredientes={[]} onCerrar={() => {}} onEmpezar={onEmpezar} />)
    await userEvent.click(screen.getByRole('button', { name: 'Empezar a cocinar' }))
    expect(onEmpezar).toHaveBeenCalledTimes(1)
  })

  it('returns focus to the card that opened it', async () => {
    const { rerender } = render(
      <>
        <button data-receta="arroz-con-huevo">abrir</button>
        <DetalleReceta receta={arrozConHuevo} ingredientes={[]} onCerrar={() => {}} onEmpezar={() => {}} />
      </>,
    )
    rerender(<button data-receta="arroz-con-huevo">abrir</button>)
    // Radix restores focus on a timer after unmount.
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'abrir' })))
  })
})
