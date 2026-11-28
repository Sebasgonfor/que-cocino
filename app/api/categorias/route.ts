import { conFuente } from '@/lib/api/errores'
import { CATEGORIAS } from '@/lib/recetas/filtros'
import { repositorio } from '@/lib/recetas/repositorio'
import { categoriaNombre } from '@/lib/recetas/textos'

export async function GET() {
  return conFuente(async () => {
    const recetas = await repositorio.todas()
    return Response.json(
      CATEGORIAS.map(id => ({ id, nombre: categoriaNombre[id], total: recetas.filter(r => r.categoria === id).length })),
    )
  })
}
