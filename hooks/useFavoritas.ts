'use client'

import { crearAlmacen } from '@/lib/almacen/almacen'
import { validarTextos } from '@/lib/almacen/listas'

const almacen = crearAlmacen<string[]>('quecocino:favoritas', [], validarTextos)

const alternar = (id: string) => almacen.actualizar(ids => (ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]))

export function useFavoritas() {
  const ids = almacen.useValor()
  return { ids, estaEn: (id: string) => ids.includes(id), alternar }
}
