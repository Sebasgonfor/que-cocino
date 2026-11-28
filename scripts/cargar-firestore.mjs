// Loads data/recetas.json into the Firestore `recetas` collection. Safe to run again: it overwrites by id.
// Usage: FIREBASE_SERVICE_ACCOUNT="$(cat ruta/a/clave.json)" node scripts/cargar-firestore.mjs
import { readFileSync } from 'node:fs'
import { cert, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const env = process.env.FIREBASE_SERVICE_ACCOUNT
if (!env) {
  console.error('Falta FIREBASE_SERVICE_ACCOUNT (el JSON de la cuenta de servicio).')
  process.exit(1)
}
const c = JSON.parse(env)
const db = getFirestore(initializeApp({ credential: cert({ projectId: c.project_id, clientEmail: c.client_email, privateKey: c.private_key }) }))

const recetas = JSON.parse(readFileSync(new URL('../data/recetas.json', import.meta.url), 'utf8'))
const coleccion = db.collection('recetas')

const lote = db.batch()
recetas.forEach((r, orden) => lote.set(coleccion.doc(r.id), { ...r, orden }))
await lote.commit()

const total = (await coleccion.count().get()).data().count
console.log(`Cargadas ${recetas.length} recetas. Documentos en Firestore: ${total}.`)
if (total !== recetas.length) {
  console.error('El conteo no coincide: hay documentos de más o de menos.')
  process.exit(1)
}
