const BASICOS = new Set(['sal', 'pimienta', 'aceite', 'agua', 'azucar'])

export const norm = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, ' ')

export const esBasico = (nombre: string): boolean => BASICOS.has(norm(nombre))
