'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

// Screen Wake Lock, on by default; the browser drops it when the tab hides, so it is re-requested on return.
export function usePantallaEncendida() {
  const soportado = typeof navigator !== 'undefined' && 'wakeLock' in navigator
  const [activa, setActiva] = useState(true)
  const cerrojo = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (!soportado || !activa) return
    let vivo = true
    const pedir = async () => {
      try {
        const l = await navigator.wakeLock.request('screen')
        if (vivo) cerrojo.current = l
        else void l.release()
      } catch {
        // Denied (low battery, background tab): the screen just dims normally.
      }
    }
    const alVolver = () => document.visibilityState === 'visible' && void pedir()
    void pedir()
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      vivo = false
      document.removeEventListener('visibilitychange', alVolver)
      void cerrojo.current?.release()
      cerrojo.current = null
    }
  }, [soportado, activa])

  return { soportado, activa, alternar: useCallback(() => setActiva(a => !a), []) }
}

export function useVoz() {
  const soportado = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [leyendo, setLeyendo] = useState(false)

  const parar = useCallback(() => {
    if (!soportado) return
    window.speechSynthesis.cancel()
    setLeyendo(false)
  }, [soportado])

  const leer = useCallback((texto: string) => {
    if (!soportado) return
    window.speechSynthesis.cancel()
    const voz = new SpeechSynthesisUtterance(texto)
    voz.lang = 'es'
    voz.onend = voz.onerror = () => setLeyendo(false)
    window.speechSynthesis.speak(voz)
    setLeyendo(true)
  }, [soportado])

  useEffect(() => () => void (soportado && window.speechSynthesis.cancel()), [soportado])

  return { soportado, leyendo, leer, parar }
}
