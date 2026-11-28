export type CodigoError = 'PARAMETRO_INVALIDO' | 'NO_ENCONTRADO' | 'FUENTE_NO_DISPONIBLE'

export const errorJson = (status: 400 | 404 | 503, codigo: CodigoError, mensaje: string): Response =>
  Response.json({ error: { codigo, mensaje } }, { status })

/** Runs a handler and turns a failed data source into a clean 503 instead of a stack trace. */
export async function conFuente(accion: () => Promise<Response>): Promise<Response> {
  try {
    return await accion()
  } catch (e) {
    if (e instanceof Error && e.name === 'FuenteNoDisponible') {
      return errorJson(503, 'FUENTE_NO_DISPONIBLE', 'No pudimos leer las recetas. Intenta de nuevo en unos segundos.')
    }
    throw e
  }
}
