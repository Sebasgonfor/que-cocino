import { conFuente, errorJson } from '@/lib/api/errores'
import { repositorio } from '@/lib/recetas/repositorio'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return conFuente(async () => {
    const receta = await repositorio.porId(id)
    if (!receta) return errorJson(404, 'NO_ENCONTRADO', `No existe una receta con id '${id}'.`)
    return Response.json(receta)
  })
}
