export type CodigoError = 'PARAMETRO_INVALIDO' | 'NO_ENCONTRADO'

export const errorJson = (status: 400 | 404, codigo: CodigoError, mensaje: string): Response =>
  Response.json({ error: { codigo, mensaje } }, { status })
