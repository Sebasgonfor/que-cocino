// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ModoCocina } from '@/components/ModoCocina'
import { RECETAS } from '@/lib/recetas/datos'

const router = { back: vi.fn(), push: vi.fn() }
vi.mock('next/navigation', () => ({ useRouter: () => router }))

const pericos = RECETAS.find(r => r.id === 'huevos-pericos')!

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('/huevos-pericos') ? Response.json(pericos) : Response.json({ error: { codigo: 'NO_ENCONTRADO', mensaje: 'x' } }, { status: 404 }))))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const abrir = async (id = 'huevos-pericos') => {
  render(<ModoCocina id={id} />)
  await screen.findByText(/Paso 1 de 3/)
}

describe('ModoCocina', () => {
  it('shows the first step with its progress', async () => {
    await abrir()
    expect(screen.getByText('Pica fino el tomate y la cebolla larga.')).toBeTruthy()
    expect(screen.getByRole('progressbar', { name: 'Progreso de la receta' }).getAttribute('aria-valuenow')).toBe('1')
    expect(screen.queryByRole('timer')).toBeNull()
  })

  it('lists the ingredients mentioned in the step', async () => {
    await abrir()
    const lista = screen.getByRole('list', { name: 'En este paso' })
    expect(within(lista).getAllByRole('listitem').map(li => li.textContent)).toEqual(['Tomate · 1 unidad', 'Cebolla larga · 2 tallos'])
  })

  it('ArrowRight goes to step 2, which has a 3 minute chip and a 3:00 timer', async () => {
    await abrir()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByText('Paso 2 de 3')).toBeTruthy()
    expect(screen.getByRole('button', { name: '3 minutos' })).toBeTruthy()
    expect(screen.getByRole('timer').textContent).toContain('3:00')
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByText('Paso 1 de 3')).toBeTruthy()
  })

  it('a running timer follows you to the next step as a pill that returns to its step', async () => {
    await abrir()
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.click(screen.getByRole('button', { name: '3 minutos' }))
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeTruthy()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByText('Paso 3 de 3')).toBeTruthy()
    const pildora = screen.getByRole('button', { name: /^Volver al paso 2/ })
    await userEvent.click(pildora)
    expect(screen.getByText('Paso 2 de 3')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^Volver al paso/ })).toBeNull()
  })

  it('Space starts and pauses the step timer', async () => {
    await abrir()
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeTruthy()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Reanudar' })).toBeTruthy()
  })

  it('the last step ends with Terminé and the finished screen', async () => {
    await abrir()
    expect(screen.queryByRole('button', { name: 'Terminé' })).toBeNull()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await userEvent.click(screen.getByRole('button', { name: 'Terminé' }))
    expect(screen.getByRole('heading', { name: '¡Buen provecho!' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Volver a las recetas' }))
    expect(router.push).toHaveBeenCalledWith('/')
  })

  it('Cocinar otra vez starts over at step 1', async () => {
    await abrir()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await userEvent.click(screen.getByRole('button', { name: 'Terminé' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cocinar otra vez' }))
    expect(screen.getByText('Paso 1 de 3')).toBeTruthy()
  })

  it('exit goes back when there is history', async () => {
    await abrir()
    window.history.pushState({}, '', '/a')
    await userEvent.click(screen.getByRole('button', { name: 'Salir del modo cocina' }))
    expect(router.back).toHaveBeenCalled()
  })

  it('shows the unavailable message for a missing recipe', async () => {
    render(<ModoCocina id="pizza" />)
    expect(await screen.findByText('Esa receta ya no está disponible')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Volver a las recetas/ }).getAttribute('href')).toBe('/')
  })

  it('shows a network error and retries', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError('red')).mockResolvedValue(Response.json(pericos))
    vi.stubGlobal('fetch', fetchMock)
    render(<ModoCocina id="huevos-pericos" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Paso 1 de 3')).toBeTruthy()
  })
})
