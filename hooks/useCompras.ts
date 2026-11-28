'use client'

import { crearAlmacen } from '@/lib/almacen/almacen'
import { agregarCompras, validarCompras, type ItemCompra, type NuevoItem } from '@/lib/almacen/compras'
import { norm } from '@/lib/recetas/normalizar'
import { agregarADespensa } from './useDespensa'

const almacen = crearAlmacen<ItemCompra[]>('quecocino:compras', [], validarCompras)

const mismo = (a: string) => (i: ItemCompra) => norm(i.nombre) === norm(a)

function agregar(nuevos: NuevoItem[]): number {
  const { items, cambiados } = agregarCompras(almacen.leer(), nuevos)
  if (cambiados) almacen.escribir(items)
  return cambiados
}

function pasarCompradosADespensa() {
  const comprados = almacen.leer().filter(i => i.comprado)
  if (!comprados.length) return
  agregarADespensa(comprados.map(i => i.nombre))
  almacen.actualizar(items => items.filter(i => !i.comprado))
}

export function useCompras() {
  const items = almacen.useValor()
  return {
    items,
    pendientes: items.filter(i => !i.comprado).length,
    agregar,
    alternar: (nombre: string) => almacen.actualizar(a => a.map(i => (mismo(nombre)(i) ? { ...i, comprado: !i.comprado } : i))),
    quitar: (nombre: string) => almacen.actualizar(a => a.filter(i => !mismo(nombre)(i))),
    limpiarComprados: () => almacen.actualizar(a => a.filter(i => !i.comprado)),
    pasarCompradosADespensa,
  }
}
