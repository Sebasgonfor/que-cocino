'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Receta } from '@/lib/recetas/tipos'
import { useRecetaUrl } from './useRecetaUrl'

// Open-recipe state shared by the home and favorites screens: the id lives in ?receta=, the data comes from the cards or the API.
export function useDetalleReceta(conocidas: readonly Receta[]) {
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
  const detalle = abierta ? (cargada?.id === abierta ? cargada : conocidas.find(r => r.id === abierta)) : undefined
  return { detalle, abrir, cerrar, aviso, setAviso, ocultarAviso }
}
