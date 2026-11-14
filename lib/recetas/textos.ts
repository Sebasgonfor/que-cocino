import type { Categoria } from './tipos'

export const categoriaNombre: Record<Categoria, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  postre: 'Postre',
  snack: 'Snack',
}

export const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const faltanCuenta = (n: number) => (n === 1 ? 'te falta 1' : `te faltan ${n}`)

export const faltanCorto = (faltan: readonly string[]) =>
  `${faltan.length === 1 ? 'Falta' : 'Faltan'} ${faltan.map(f => f.toLowerCase()).join(', ')}`

export const porciones = (n: number) => `${n} ${n === 1 ? 'porción' : 'porciones'}`
