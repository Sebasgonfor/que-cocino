import { norm } from '@/lib/recetas/normalizar'

export type ItemCompra = { nombre: string; cantidad?: string; recetaId?: string; comprado: boolean }
export type NuevoItem = { nombre: string; cantidad?: string; recetaId?: string }

const MAX_ITEMS = 500
const MAX_TEXTO = 120

export function validarCompras(crudo: unknown): ItemCompra[] | null {
  if (!Array.isArray(crudo)) return null
  const items: ItemCompra[] = []
  for (const i of crudo.slice(0, MAX_ITEMS)) {
    if (!i || typeof i !== 'object') continue
    const { nombre, cantidad, recetaId, comprado } = i as Record<string, unknown>
    if (typeof nombre !== 'string' || !nombre.trim() || typeof comprado !== 'boolean') continue
    items.push({
      nombre: nombre.trim().slice(0, MAX_TEXTO),
      comprado,
      ...(typeof cantidad === 'string' && cantidad && { cantidad: cantidad.slice(0, MAX_TEXTO) }),
      ...(typeof recetaId === 'string' && recetaId && { recetaId }),
    })
  }
  return items
}

// Duplicates (case/accent-insensitive) merge. The same recipe adding twice changes nothing.
export function agregarCompras(actuales: ItemCompra[], nuevos: NuevoItem[]): { items: ItemCompra[]; cambiados: number } {
  const items = [...actuales]
  let cambiados = 0
  for (const n of nuevos) {
    const nombre = n.nombre.trim()
    if (!nombre) continue
    const i = items.findIndex(x => norm(x.nombre) === norm(nombre))
    if (i === -1) {
      if (items.length >= MAX_ITEMS) continue
      items.push({ nombre, comprado: false, ...(n.cantidad && { cantidad: n.cantidad }), ...(n.recetaId && { recetaId: n.recetaId }) })
      cambiados++
      continue
    }
    const ya = items[i]
    if (n.recetaId && ya.recetaId === n.recetaId) continue
    const cantidad = [ya.cantidad, n.cantidad].filter((c, k, todas): c is string => Boolean(c) && todas.indexOf(c) === k).join(' + ')
    items[i] = { ...ya, comprado: false, ...(cantidad && { cantidad }), ...(!ya.recetaId && n.recetaId && { recetaId: n.recetaId }) }
    cambiados++
  }
  return { items, cambiados }
}
