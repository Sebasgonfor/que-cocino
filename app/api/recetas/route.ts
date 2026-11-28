import { conFuente, errorJson } from '@/lib/api/errores'
import { buscar } from '@/lib/recetas/coincidencia'
import { filtrar, leerFiltros } from '@/lib/recetas/filtros'
import { repositorio } from '@/lib/recetas/repositorio'

const MAX_LARGO = 500
const MAX_ITEMS = 20

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const crudo = params.get('ingredientes') ?? ''
  if (crudo.length > MAX_LARGO) {
    return errorJson(400, 'PARAMETRO_INVALIDO', `El parámetro 'ingredientes' no puede pasar de ${MAX_LARGO} caracteres.`)
  }
  const items = crudo.split(',').map(s => s.trim()).filter(Boolean)
  if (items.length > MAX_ITEMS) {
    return errorJson(400, 'PARAMETRO_INVALIDO', `Puedes enviar como máximo ${MAX_ITEMS} ingredientes.`)
  }
  const lectura = leerFiltros(params)
  if (!lectura.ok) return errorJson(400, 'PARAMETRO_INVALIDO', lectura.mensaje)

  return conFuente(async () => {
    const resultados = filtrar(buscar(items, await repositorio.todas()), lectura.filtros)
    return Response.json({ total: resultados.length, resultados })
  })
}
