import { errorJson } from '@/lib/api/errores'
import { RECETAS } from '@/lib/recetas/datos'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const receta = RECETAS.find(r => r.id === id)
  if (!receta) return errorJson(404, 'NO_ENCONTRADO', `No existe una receta con id '${id}'.`)
  return Response.json(receta)
}
