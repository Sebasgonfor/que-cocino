import { listarIngredientes } from '@/lib/recetas/datos'

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q') ?? undefined
  return Response.json(listarIngredientes(q))
}
