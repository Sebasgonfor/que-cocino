import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import type { Fuente } from '../repositorio'
import type { Receta } from '../tipos'

export const COLECCION = 'recetas'

/** A document is a Receta plus `orden`, the position in the original catalog (Firestore has no stable order). */
export type DocumentoReceta = Receta & { orden: number }

export function esReceta(d: unknown): d is DocumentoReceta {
  const r = d as Partial<DocumentoReceta> | null
  return (
    !!r &&
    typeof r.id === 'string' &&
    typeof r.nombre === 'string' &&
    typeof r.categoria === 'string' &&
    typeof r.tiempo === 'number' &&
    typeof r.porciones === 'number' &&
    Array.isArray(r.ingredientes) &&
    Array.isArray(r.pasos)
  )
}

export function ordenarYLimpiar(docs: readonly unknown[]): Receta[] {
  return docs
    .filter(esReceta)
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
    .map(d => {
      const receta: Partial<DocumentoReceta> = { ...d }
      delete receta.orden
      return receta as Receta
    })
}

export function leerCredenciales(env: string | undefined) {
  if (!env?.trim()) return null
  try {
    return JSON.parse(env) as { project_id: string; client_email: string; private_key: string }
  } catch {
    // A broken variable must not take the app down; it falls back to the bundled JSON and /api/salud shows it.
    console.error('FIREBASE_SERVICE_ACCOUNT no es un JSON válido; se usa el catálogo local.')
    return null
  }
}

export function crearFuenteFirestore(env = process.env.FIREBASE_SERVICE_ACCOUNT): Fuente | null {
  const credenciales = leerCredenciales(env)
  if (!credenciales) return null

  return {
    nombre: 'firestore',
    async todas() {
      const app = getApps()[0] ?? initializeApp({
        credential: cert({
          projectId: credenciales.project_id,
          clientEmail: credenciales.client_email,
          privateKey: credenciales.private_key,
        }),
      })
      const snap = await getFirestore(app).collection(COLECCION).get()
      return ordenarYLimpiar(snap.docs.map(d => d.data()))
    },
  }
}
