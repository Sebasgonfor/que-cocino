import { describe, expect, it } from 'vitest'
import { canon, esBasico, norm } from '@/lib/recetas/normalizar'

const conocidos = new Set(['huevo', 'limon', 'tomate', 'cebolla larga'])

describe('norm', () => {
  it('lowercases, trims and strips accents', () => {
    expect(norm(' HUEVO ')).toBe('huevo')
    expect(norm('Fríjol')).toBe('frijol')
    expect(norm('cebolla   larga')).toBe('cebolla larga')
  })
})

describe('canon', () => {
  it('turns simple plurals into known singulars', () => {
    expect(canon('Huevos', conocidos)).toBe('huevo')
    expect(canon('LIMONES', conocidos)).toBe('limon')
    expect(canon('tomates', conocidos)).toBe('tomate')
  })

  it('keeps unknown words, dropping a trailing s', () => {
    expect(canon('quinoa', conocidos)).toBe('quinoa')
    expect(canon('lentejas', conocidos)).toBe('lenteja')
  })
})

describe('esBasico', () => {
  it('recognizes basics regardless of accents and case', () => {
    expect(esBasico('Azúcar')).toBe(true)
    expect(esBasico('Sal')).toBe(true)
    expect(esBasico('Huevo')).toBe(false)
  })
})
