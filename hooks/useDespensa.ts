'use client'

import { crearAlmacen } from '@/lib/almacen/almacen'
import { claveNombre, unirNombres, validarTextos } from '@/lib/almacen/listas'

// Above the 20 chips the home screen accepts: bought items moved from the list must not be dropped silently.
const MAX = 50

export const almacenDespensa = crearAlmacen<string[]>('quecocino:despensa', [], validarTextos)

export const agregarADespensa = (nuevos: string[]) => almacenDespensa.actualizar(actual => unirNombres(actual, nuevos, MAX))

export function useDespensa() {
  const nombres = almacenDespensa.useValor()
  return {
    nombres,
    set: (siguiente: string[]) => almacenDespensa.escribir(unirNombres([], siguiente, MAX)),
    agregar: agregarADespensa,
    quitar: (nombre: string) => almacenDespensa.actualizar(a => a.filter(n => claveNombre(n) !== claveNombre(nombre))),
  }
}
