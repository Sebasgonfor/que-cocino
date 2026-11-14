'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type EstadoTemporizador = 'listo' | 'corriendo' | 'pausado' | 'terminado'
export type Temporizador = { id: string; etiqueta: string; paso: number; total: number; restante: number; estado: EstadoTemporizador }
export type NuevoTemporizador = { id: string; etiqueta: string; paso: number; total: number }

// `fin` (epoch ms) exists only while running; `restanteMs` only while not running.
type Interno = NuevoTemporizador & { base: number; estado: EstadoTemporizador; restanteMs: number; fin: number }

const TICK_MS = 250

export function useTemporizadores(alTerminar?: (t: Temporizador) => void) {
  const lista = useRef<Interno[]>([])
  const [internos, setInternos] = useState<Interno[]>([])
  const [ahora, setAhora] = useState(() => Date.now())
  const callback = useRef(alTerminar)
  useEffect(() => {
    callback.current = alTerminar
  }, [alTerminar])

  const aplicar = useCallback((siguiente: Interno[]) => {
    lista.current = siguiente
    setInternos(siguiente)
    setAhora(Date.now())
  }, [])
  const cambiar = useCallback((id: string, f: (t: Interno, ahora: number) => Interno) => {
    const ahora = Date.now()
    aplicar(lista.current.map(t => (t.id === id ? f(t, ahora) : t)))
  }, [aplicar])

  const iniciar = useCallback((id: string) => cambiar(id, (t, ahora) => {
    if (t.estado === 'corriendo') return t
    const ms = t.estado === 'terminado' ? t.base * 1000 : t.restanteMs
    return { ...t, estado: 'corriendo', total: t.estado === 'terminado' ? t.base : t.total, fin: ahora + ms }
  }), [cambiar])
  const pausar = useCallback((id: string) => cambiar(id, (t, ahora) => (t.estado === 'corriendo' ? { ...t, estado: 'pausado', restanteMs: Math.max(0, t.fin - ahora) } : t)), [cambiar])
  const alternar = useCallback((id: string) => {
    const t = lista.current.find(x => x.id === id)
    if (t) (t.estado === 'corriendo' ? pausar : iniciar)(id)
  }, [iniciar, pausar])
  const sumar = useCallback((id: string, segundos: number) => cambiar(id, t => {
    if (t.estado === 'corriendo') return { ...t, total: t.total + segundos, fin: t.fin + segundos * 1000 }
    // An expired timer gets a fresh countdown of just the added time.
    if (t.estado === 'terminado') return { ...t, estado: 'pausado', total: segundos, restanteMs: segundos * 1000 }
    return { ...t, total: t.total + segundos, restanteMs: t.restanteMs + segundos * 1000 }
  }), [cambiar])
  const reiniciar = useCallback((id: string) => cambiar(id, t => ({ ...t, estado: 'listo', total: t.base, restanteMs: t.base * 1000 })), [cambiar])
  const quitar = useCallback((id: string) => aplicar(lista.current.filter(t => t.id !== id)), [aplicar])
  const crear = useCallback((n: NuevoTemporizador) => {
    if (lista.current.some(t => t.id === n.id)) return
    aplicar([...lista.current, { ...n, base: n.total, estado: 'listo', restanteMs: n.total * 1000, fin: 0 }])
  }, [aplicar])

  const hayCorriendo = internos.some(t => t.estado === 'corriendo')
  useEffect(() => {
    if (!hayCorriendo) return
    const id = setInterval(() => {
      const ahora = Date.now()
      const vencidos = lista.current.filter(t => t.estado === 'corriendo' && t.fin <= ahora)
      if (vencidos.length) {
        aplicar(lista.current.map(t => (vencidos.includes(t) ? { ...t, estado: 'terminado' as const, restanteMs: 0 } : t)))
        for (const t of vencidos) callback.current?.({ id: t.id, etiqueta: t.etiqueta, paso: t.paso, total: t.total, restante: 0, estado: 'terminado' })
      } else setAhora(ahora)
    }, TICK_MS)
    return () => clearInterval(id)
  }, [hayCorriendo, aplicar])

  const temporizadores = useMemo<Temporizador[]>(
    () => internos.map(({ id, etiqueta, paso, total, estado, restanteMs, fin }) => ({
      id, etiqueta, paso, total, estado,
      restante: estado === 'corriendo' ? Math.max(0, Math.ceil((fin - ahora) / 1000)) : Math.ceil(restanteMs / 1000),
    })),
    [internos, ahora],
  )

  return { temporizadores, crear, iniciar, pausar, alternar, sumar, reiniciar, quitar }
}
