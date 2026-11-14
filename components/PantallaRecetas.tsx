'use client'

import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { useRecetaUrl } from '@/hooks/useRecetaUrl'
import { useRecetas } from '@/hooks/useRecetas'
import type { Receta } from '@/lib/recetas/tipos'
import { Aviso } from './Aviso'
import { DetalleReceta } from './DetalleReceta'
import { BuscadorIngredientes } from './BuscadorIngredientes'
import { ErrorRecetas, Esqueletos, SinResultados } from './Estados'
import { RecetaDestacada } from './RecetaDestacada'
import { TarjetaReceta } from './TarjetaReceta'

const EASE = [0.32, 0.72, 0, 1] as const

const leerIngredientes = (valor: string | null) => [...new Set((valor ?? '').split(',').map(s => s.trim()).filter(Boolean))].slice(0, 20)

export function PantallaRecetas() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  // Local state is the source of truth: router.replace is async, so reading chips back from the URL drops fast consecutive adds.
  const [ingredientes, setIngredientes] = useState(() => leerIngredientes(params.get('ingredientes')))
  const { estado, resultados, reintentar, actualizando } = useRecetas(ingredientes)

  const cambiar = useCallback(
    (siguiente: string[]) => {
      setIngredientes(siguiente)
      const p = new URLSearchParams(window.location.search)
      if (siguiente.length) p.set('ingredientes', siguiente.join(','))
      else p.delete('ingredientes')
      const qs = p.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router],
  )

  const { id: abierta, abrir, cerrar } = useRecetaUrl()
  const [cargada, setCargada] = useState<Receta | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const ocultarAviso = useCallback(() => setAviso(null), [])

  useEffect(() => {
    if (!abierta) return
    const control = new AbortController()
    fetch(`/api/recetas/${encodeURIComponent(abierta)}`, { signal: control.signal })
      .then(async r => {
        if (r.status === 404) {
          setAviso('Esa receta ya no está disponible')
          cerrar()
          return
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        setCargada(await r.json())
      })
      .catch(() => {
        if (control.signal.aborted) return
        setAviso('No pudimos abrir la receta. Inténtalo otra vez.')
        cerrar()
      })
    return () => control.abort()
  }, [abierta, cerrar])

  // Cards already carry the recipe, so the sheet opens without waiting for the request.
  const detalle = abierta ? (cargada?.id === abierta ? cargada : resultados.find(r => r.id === abierta)) : undefined
  const [destacada, ...resto] = resultados

  return (
    <MotionConfig reducedMotion="user">
      <Aviso mensaje={aviso} onOcultar={ocultarAviso} />
      {detalle && <DetalleReceta key={detalle.id} receta={detalle} ingredientes={ingredientes} onCerrar={cerrar} onEmpezar={() => router.push(`/cocinar/${encodeURIComponent(detalle.id)}`)} onAviso={setAviso} />}
      <BuscadorIngredientes ingredientes={ingredientes} onCambiar={cambiar} />
      <section aria-label="Recetas" aria-live="polite" aria-busy={actualizando} className="flex flex-col gap-5 sm:gap-7">
        {estado === 'cargando' ? (
          <Esqueletos />
        ) : estado === 'error' ? (
          <ErrorRecetas onReintentar={reintentar} />
        ) : !destacada ? (
          <SinResultados ingredientes={ingredientes} onQuitar={n => cambiar(ingredientes.filter(i => i !== n))} />
        ) : (
          <div className={`flex flex-col gap-5 transition-opacity duration-200 sm:gap-7 ${actualizando ? 'opacity-50' : ''}`}>
            <RecetaDestacada key={destacada.id} receta={destacada} onAbrir={abrir} />
            {resto.length > 0 && (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[22px] font-bold tracking-[-0.01em] sm:text-[26px] sm:tracking-[-0.02em]">
                    {ingredientes.length ? 'También puedes cocinar' : 'Todas las recetas'}
                  </h2>
                  <span className="text-[15px] text-secondary">
                    {resultados.length} {resultados.length === 1 ? 'receta' : 'recetas'}
                  </span>
                </div>
                <ul className="grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-4">
                  <AnimatePresence initial={false} mode="popLayout">
                    {resto.map(r => (
                      <motion.li
                        key={r.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.48, ease: EASE }}
                      >
                        <TarjetaReceta receta={r} onAbrir={abrir} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </>
            )}
          </div>
        )}
      </section>
    </MotionConfig>
  )
}
