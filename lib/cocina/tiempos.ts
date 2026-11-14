export type TiempoDetectado = { texto: string; segundos: number; inicio: number; fin: number }

const PALABRAS: Record<string, number> = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, quince: 15, veinte: 20, treinta: 30 }
const NUM = '\\d+(?:[.,]\\d+)?|' + Object.keys(PALABRAS).join('|')
const UNIDAD = 'segundos?|seg|minutos?|min|horas?|h'
// Lookarounds instead of \b: JS word boundaries ignore accented letters.
const PATRON = new RegExp(
  `(?<![\\p{L}\\d])(?:(media hora)|(${NUM})(?:\\s*(?:a|-|–)\\s*(${NUM}))?\\s*(${UNIDAD}))(?![\\p{L}\\d])`,
  'giu',
)

const valor = (s: string) => PALABRAS[s.toLowerCase()] ?? parseFloat(s.replace(',', '.'))

// Ranges ("8 a 10 minutos") use the upper bound; "por lado" keeps the single duration.
export function detectarTiempos(paso: string): TiempoDetectado[] {
  return [...paso.matchAll(PATRON)].map(m => {
    const [texto, media, desde, hasta, unidad] = m
    const segundos = media ? 1800 : Math.round(valor(hasta ?? desde) * (/^h/i.test(unidad) ? 3600 : /^m/i.test(unidad) ? 60 : 1))
    return { texto, segundos, inicio: m.index, fin: m.index + texto.length }
  })
}
