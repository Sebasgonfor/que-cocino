'use client'

import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { useDetalleReceta } from '@/hooks/useDetalleReceta'
import { useFavoritas } from '@/hooks/useFavoritas'
import { useHidratado } from '@/lib/almacen/almacen'
import type { Resultado } from '@/lib/recetas/coincidencia'
import { Aviso } from './Aviso'
import { DetalleReceta } from './DetalleReceta'
import { botonPrimario, ErrorRecetas, EstadoVacio, Esqueletos } from './Estados'
import { IconoCorazon } from './iconos'
import { TarjetaReceta } from './TarjetaReceta'

const EASE = [0.32, 0.72, 0, 1] as const
const POR_PETICION = 50 // The API accepts at most 50 ids per request.

async function pedir(ids: string[], signal: AbortSignal): Promise<Resultado[]> {
  const trozos = Array.from({ length: Math.ceil(ids.length / POR_PETICION) }, (_, i) => ids.slice(i * POR_PETICION, (i + 1) * POR_PETICION))
  const respuestas = await Promise.all(
    trozos.map(async t => {
      const r = await fetch(`/api/recetas?ids=${encodeURIComponent(t.join(','))}`, { signal })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return ((await r.json()) as { resultados: Resultado[] }).resultados
    }),
  )
  return respuestas.flat()
}

export function PantallaFavoritas() {
  const router = useRouter()
  const hidratado = useHidratado()
  const { ids } = useFavoritas()
  const [cargadas, setCargadas] = useState<Resultado[]>([])
  const [falloEn, setFalloEn] = useState('')
  const [intento, setIntento] = useState(0)

  // Only ids not loaded yet are requested, so un-favoriting never refetches or flashes a skeleton.
  const nuevos = ids.filter(id => !cargadas.some(r => r.id === id))
  const clave = nuevos.join(',')
  const error = falloEn === `${clave}|${intento}` // A retry changes `intento`, which clears the error.
  const [pedidas, setPedidas] = useState('')

  useEffect(() => {
    if (!clave) return
    const control = new AbortController()
    pedir(clave.split(','), control.signal)
      .then(nuevas => {
        setCargadas(previas => [...previas, ...nuevas.filter(n => !previas.some(p => p.id === n.id))])
        setPedidas(clave)
      })
      .catch(() => !control.signal.aborted && setFalloEn(`${clave}|${intento}`))
    return () => control.abort()
  }, [clave, intento])

  const { detalle, abrir, cerrar, aviso, setAviso, ocultarAviso } = useDetalleReceta(cargadas)
  const reintentar = useCallback(() => setIntento(n => n + 1), [])

  const visibles = cargadas.filter(r => ids.includes(r.id))
  const cargando = !hidratado || (nuevos.length > 0 && !error && pedidas !== clave)

  return (
    <MotionConfig reducedMotion="user">
      <Aviso mensaje={aviso} onOcultar={ocultarAviso} />
      {detalle && <DetalleReceta key={detalle.id} receta={detalle} ingredientes={[]} onCerrar={cerrar} onEmpezar={() => router.push(`/cocinar/${encodeURIComponent(detalle.id)}`)} onAviso={setAviso} />}
      <section aria-label="Favoritas" aria-live="polite" className="flex flex-col gap-5 sm:gap-7">
        {!hidratado ? (
          <Esqueletos />
        ) : ids.length === 0 ? (
          <EstadoVacio icono={<IconoCorazon size={26} />} titulo="Aún no tienes favoritas" texto="Toca el corazón de una receta para guardarla aquí y encontrarla rápido.">
            <Link href="/" className={botonPrimario}>
              Ver recetas
            </Link>
          </EstadoVacio>
        ) : error && visibles.length === 0 ? (
          <ErrorRecetas onReintentar={reintentar} />
        ) : cargando && visibles.length === 0 ? (
          <Esqueletos />
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[22px] font-bold tracking-[-0.01em] sm:text-[26px] sm:tracking-[-0.02em]">Tus favoritas</h2>
              <span className="text-[15px] text-secondary">
                {visibles.length} {visibles.length === 1 ? 'receta' : 'recetas'}
              </span>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-4">
              <AnimatePresence initial={false} mode="popLayout">
                {visibles.map(r => (
                  <motion.li key={r.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.48, ease: EASE }}>
                    <TarjetaReceta receta={r} onAbrir={abrir} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </>
        )}
      </section>
    </MotionConfig>
  )
}
