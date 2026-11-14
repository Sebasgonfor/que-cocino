import { errorJson } from '@/lib/api/errores'
import { buscar } from '@/lib/recetas/coincidencia'

const MAX_LARGO = 500
const MAX_ITEMS = 20

export async function GET(request: Request) {
  const crudo = new URL(request.url).searchParams.get('ingredientes') ?? ''
  if (crudo.length > MAX_LARGO) {
    return errorJson(400, 'PARAMETRO_INVALIDO', `El parámetro 'ingredientes' no puede pasar de ${MAX_LARGO} caracteres.`)
  }
  const items = crudo.split(',').map(s => s.trim()).filter(Boolean)
  if (items.length > MAX_ITEMS) {
    return errorJson(400, 'PARAMETRO_INVALIDO', `Puedes enviar como máximo ${MAX_ITEMS} ingredientes.`)
  }
  const resultados = buscar(items)
  return Response.json({ total: resultados.length, resultados })
}
