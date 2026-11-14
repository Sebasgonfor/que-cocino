// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PantallaFinal } from '@/components/cocina/PantallaFinal'
import { RECETAS } from '@/lib/recetas/datos'

const chocolate = RECETAS.find(r => r.id === 'chocolate-con-queso')!
const nada = () => {}

afterEach(cleanup)

describe('PantallaFinal', () => {
  it('says the dish is ready and reports the real cooking time', () => {
    render(<PantallaFinal receta={chocolate} minutos={7} onSalir={nada} onVolver={nada} onRepetir={nada} />)
    expect(screen.getByText('Chocolate con queso, listo en 7 minutos.')).toBeTruthy()
    const tuTiempo = screen.getByText('Tu tiempo').closest('div')!
    expect(tuTiempo.textContent).toContain('7 min')
  })

  it('uses the singular for one minute', () => {
    render(<PantallaFinal receta={chocolate} minutos={1} onSalir={nada} onVolver={nada} onRepetir={nada} />)
    expect(screen.getByText('Chocolate con queso, listo en 1 minuto.')).toBeTruthy()
  })
})
