import { conFuente } from '@/lib/api/errores'
import { repositorio } from '@/lib/recetas/repositorio'

/** Liveness plus the data source in use, so a deploy can be checked with one request. */
export async function GET() {
  return conFuente(async () => {
    await repositorio.todas()
    return Response.json(
      { estado: 'ok', ...repositorio.estado(), hora: new Date().toISOString() },
      { headers: { 'cache-control': 'no-store' } },
    )
  })
}
