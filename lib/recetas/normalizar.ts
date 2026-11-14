const BASICOS = new Set(['sal', 'pimienta', 'aceite', 'agua', 'azucar'])

export const norm = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, ' ')

export const esBasico = (nombre: string): boolean => BASICOS.has(norm(nombre))

export function canon(word: string, conocidos: ReadonlySet<string>): string {
  const w = norm(word)
  for (const c of [w, w.replace(/es$/, ''), w.replace(/s$/, '')]) if (conocidos.has(c)) return c
  return w.replace(/s$/, '')
}
