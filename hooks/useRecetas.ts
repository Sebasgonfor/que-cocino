'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Resultado } from '@/lib/recetas/coincidencia'

export type EstadoRecetas = 'cargando' | 'listo' | 'error'

const ESPERA_MS = 250

export function useRecetas(ingredientes: string[]) {
  const clave = ingredientes.join(',')
  const [estado, setEstado] = useState<EstadoRecetas>('cargando')
  const [resultados, setResultados] = useState<Resultado[]>([])
  const [actualizando, setActualizando] = useState(false)
  const [intento, setIntento] = useState(0)

  // Debounce is for typing; the first load should not wait.
  const primera = useRef(true)

  useEffect(() => {
    const control = new AbortController()
    const espera = setTimeout(async () => {
      primera.current = false
      setActualizando(true)
      setEstado(e => (e === 'error' ? 'cargando' : e))
      try {
        const r = await fetch(`/api/recetas?ingredientes=${encodeURIComponent(clave)}`, { signal: control.signal })
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        const datos: { resultados: Resultado[] } = await r.json()
        if (control.signal.aborted) return
        setResultados(datos.resultados)
        setEstado('listo')
      } catch {
        if (control.signal.aborted) return
        setEstado('error')
      }
      setActualizando(false)
    }, primera.current ? 0 : ESPERA_MS)
    return () => {
      clearTimeout(espera)
      control.abort()
    }
  }, [clave, intento])

  const reintentar = useCallback(() => setIntento(n => n + 1), [])

  return { estado, resultados, reintentar, actualizando }
}
