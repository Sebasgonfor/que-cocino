// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DetalleReceta } from '@/components/DetalleReceta'
import { PantallaCompras } from '@/components/PantallaCompras'
import { RECETAS } from '@/lib/recetas/datos'

const arroz = RECETAS.find(r => r.id === 'arroz-con-huevo')!
const guardar = (items: unknown[]) => localStorage.setItem('quecocino:compras', JSON.stringify(items))
const leer = (clave: string) => JSON.parse(localStorage.getItem(clave) ?? 'null')

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('DetalleReceta: Agregar lo que falta', () => {
  it('adds the missing ingredients with quantity and recipe, and says how many', async () => {
    const onAviso = vi.fn()
    render(<DetalleReceta receta={arroz} ingredientes={['huevos']} onCerrar={() => {}} onEmpezar={() => {}} onAviso={onAviso} />)
    await userEvent.click(screen.getByRole('button', { name: 'Agregar lo que falta' }))
    expect(onAviso).toHaveBeenCalledWith('Agregamos 1 a tu lista de compras')
    expect(leer('quecocino:compras')).toEqual([expect.objectContaining({ nombre: 'Arroz', recetaId: arroz.id, comprado: false, cantidad: expect.any(String) })])
  })

  it('is idempotent: pressing twice does not duplicate', async () => {
    const onAviso = vi.fn()
    render(<DetalleReceta receta={arroz} ingredientes={['huevos']} onCerrar={() => {}} onEmpezar={() => {}} onAviso={onAviso} />)
    const boton = screen.getByRole('button', { name: 'Agregar lo que falta' })
    await userEvent.click(boton)
    await userEvent.click(boton)
    expect(leer('quecocino:compras')).toHaveLength(1)
    expect(onAviso).toHaveBeenLastCalledWith('Ya está todo en tu lista de compras')
  })

  it('is absent when nothing is missing', () => {
    render(<DetalleReceta receta={arroz} ingredientes={['huevos', 'arroz']} onCerrar={() => {}} onEmpezar={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Agregar lo que falta' })).toBeNull()
  })
})

describe('PantallaCompras', () => {
  it('explains the empty list', async () => {
    render(<PantallaCompras />)
    expect(await screen.findByText('Tu lista de compras está vacía')).toBeTruthy()
  })

  it('groups pending and bought items and toggles with a checkbox', async () => {
    guardar([{ nombre: 'Arroz', comprado: false, cantidad: '1 taza' }, { nombre: 'Leche', comprado: true }])
    render(<PantallaCompras />)
    const pendientes = await screen.findByRole('list', { name: 'Pendientes' })
    const comprados = screen.getByRole('list', { name: 'Comprados' })
    expect(within(pendientes).getByText('Arroz')).toBeTruthy()
    expect(within(pendientes).getByText('1 taza')).toBeTruthy()
    expect(within(comprados).getByText('Leche')).toBeTruthy()
    await userEvent.click(within(pendientes).getByRole('checkbox', { name: /Arroz/ }))
    expect(leer('quecocino:compras')[0].comprado).toBe(true)
    expect(screen.queryByRole('list', { name: 'Pendientes' })).toBeNull()
  })

  it('removes an item', async () => {
    guardar([{ nombre: 'Arroz', comprado: false }, { nombre: 'Sal', comprado: false }])
    render(<PantallaCompras />)
    await userEvent.click(await screen.findByRole('button', { name: 'Quitar Arroz' }))
    expect(leer('quecocino:compras').map((i: { nombre: string }) => i.nombre)).toEqual(['Sal'])
  })

  it('clears bought items and moves them to the pantry', async () => {
    guardar([{ nombre: 'Arroz', comprado: true }, { nombre: 'Leche', comprado: true }, { nombre: 'Sal', comprado: false }])
    render(<PantallaCompras />)
    await userEvent.click(await screen.findByRole('button', { name: 'Pasar comprados a la despensa' }))
    expect(leer('quecocino:despensa')).toEqual(['Arroz', 'Leche'])
    expect(leer('quecocino:compras').map((i: { nombre: string }) => i.nombre)).toEqual(['Sal'])
    expect(screen.queryByRole('button', { name: 'Limpiar comprados' })).toBeNull()
  })

  it('"Limpiar comprados" only deletes bought items', async () => {
    guardar([{ nombre: 'Arroz', comprado: true }, { nombre: 'Sal', comprado: false }])
    render(<PantallaCompras />)
    await userEvent.click(await screen.findByRole('button', { name: 'Limpiar comprados' }))
    expect(leer('quecocino:compras').map((i: { nombre: string }) => i.nombre)).toEqual(['Sal'])
    expect(leer('quecocino:despensa')).toBeNull()
  })

  it('renders 150 items and very long names', async () => {
    guardar([...Array.from({ length: 150 }, (_, i) => ({ nombre: `Producto ${i}`, comprado: false })), { nombre: 'x'.repeat(120), comprado: false }])
    render(<PantallaCompras />)
    expect(await screen.findAllByRole('checkbox')).toHaveLength(151)
    expect(screen.getByText('151 pendientes')).toBeTruthy()
  })
})
