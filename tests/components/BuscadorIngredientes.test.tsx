// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BuscadorIngredientes } from '@/components/BuscadorIngredientes'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(['Arroz', 'Cebolla', 'Cebolla larga', 'Huevo', 'Tomate'])))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

async function montar() {
  const onCambiar = vi.fn()
  render(<BuscadorIngredientes ingredientes={[]} onCambiar={onCambiar} />)
  await waitFor(() => expect(fetch).toHaveBeenCalled())
  return { onCambiar, input: screen.getByRole('combobox') }
}

describe('BuscadorIngredientes', () => {
  it('Enter on a partial word adds the first suggestion, not the fragment', async () => {
    const { onCambiar, input } = await montar()
    await userEvent.type(input, 'hue')
    await screen.findByRole('option', { name: /Huevo/ })
    await userEvent.keyboard('{Enter}')
    expect(onCambiar).toHaveBeenCalledWith(['Huevo'])
  })

  it('splits pasted text on commas into separate chips', async () => {
    const { onCambiar, input } = await montar()
    await userEvent.click(input)
    await userEvent.paste('huevos, arroz')
    await userEvent.keyboard('{Enter}')
    expect(onCambiar).toHaveBeenCalledWith(['Huevo', 'Arroz'])
  })
})
