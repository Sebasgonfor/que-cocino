import { describe, expect, it } from 'vitest'
import { detectarTiempos } from '@/lib/cocina/tiempos'
import { RECETAS } from '@/lib/recetas/datos'

const un = (paso: string) => detectarTiempos(paso)[0]

describe('detectarTiempos', () => {
  it.each([
    ['Sofríelos 3 minutos en el aceite.', '3 minutos', 180],
    ['Cocina 1 minuto.', '1 minuto', 60],
    ['Espera un minuto.', 'un minuto', 60],
    ['Hornea media hora.', 'media hora', 1800],
    ['Deja reposar 1 hora.', '1 hora', 3600],
    ['Hierve 2 horas.', '2 horas', 7200],
    ['Cocina 45 minutos a fuego bajo.', '45 minutos', 2700],
    ['Dora 30 segundos.', '30 segundos', 30],
    ['Dora 2 minutos por lado.', '2 minutos', 120],
    ['Cocina de 8 a 10 minutos.', '8 a 10 minutos', 600],
    ['Cocina 8-10 minutos.', '8-10 minutos', 600],
    ['Hierve dos minutos.', 'dos minutos', 120],
    ['Cocina 1,5 horas.', '1,5 horas', 5400],
  ])('%s', (paso, texto, segundos) => {
    expect(un(paso)).toMatchObject({ texto, segundos })
  })

  it('returns offsets of the matched text', () => {
    const paso = 'Sofríelos 3 minutos en el aceite.'
    const [t] = detectarTiempos(paso)
    expect(paso.slice(t.inicio, t.fin)).toBe('3 minutos')
  })

  it('finds several durations in order', () => {
    expect(detectarTiempos('Hierve 10 minutos y deja reposar 30 segundos.').map(t => t.segundos)).toEqual([600, 30])
  })

  it.each(['Remoja los fríjoles desde la noche anterior.', 'Pica fino el tomate.', 'Sirve de inmediato.', 'Agrega 2 huevos.', ''])('no match: %s', paso => {
    expect(detectarTiempos(paso)).toEqual([])
  })

  it('never throws on any real step', () => {
    for (const r of RECETAS) for (const p of r.pasos) expect(() => detectarTiempos(p)).not.toThrow()
  })
})
