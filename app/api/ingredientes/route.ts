import { conFuente } from '@/lib/api/errores'
import { listarIngredientes } from '@/lib/recetas/datos'
import { repositorio } from '@/lib/recetas/repositorio'

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q') ?? undefined
  return conFuente(async () => Response.json(listarIngredientes(q, await repositorio.todas())))
}
