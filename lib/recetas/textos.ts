import type { Categoria } from './tipos'

export const categoriaNombre: Record<Categoria, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  postre: 'Postre',
  snack: 'Snack',
}

export const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
