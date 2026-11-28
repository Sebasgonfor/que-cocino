import { useSyncExternalStore } from 'react'

/**
 * A tiny localStorage-backed store for useSyncExternalStore.
 * Server snapshot is the empty value; corrupt or unavailable storage degrades to empty / in-memory.
 */
export function crearAlmacen<T>(clave: string, vacio: T, validar: (crudo: unknown) => T | null) {
  // The parsed value is cached per raw string so getSnapshot returns a stable reference.
  let cache: { raw: string | null; valor: T } = { raw: null, valor: vacio }
  let soloMemoria = false
  const oyentes = new Set<() => void>()

  function leer(): T {
    if (soloMemoria) return cache.valor
    let raw: string | null
    try {
      raw = localStorage.getItem(clave)
    } catch {
      return cache.valor
    }
    if (raw === cache.raw) return cache.valor
    let valor = vacio
    if (raw !== null) {
      try {
        valor = validar(JSON.parse(raw)) ?? vacio
      } catch {
        // Corrupt JSON: treat as empty.
      }
    }
    cache = { raw, valor }
    return valor
  }

  function escribir(valor: T) {
    const raw = JSON.stringify(valor)
    try {
      localStorage.setItem(clave, raw)
    } catch {
      soloMemoria = true // Blocked or full: keep working for this session.
    }
    cache = { raw, valor }
    oyentes.forEach(o => o())
  }

  const aviso = (e: StorageEvent) => {
    if (e.key === null || e.key === clave) oyentes.forEach(o => o())
  }

  function suscribir(oyente: () => void) {
    if (!oyentes.size) window.addEventListener('storage', aviso)
    oyentes.add(oyente)
    return () => {
      oyentes.delete(oyente)
      if (!oyentes.size) window.removeEventListener('storage', aviso)
    }
  }

  return {
    leer,
    escribir,
    actualizar: (fn: (actual: T) => T) => escribir(fn(leer())),
    suscribir,
    useValor: () => useSyncExternalStore(suscribir, leer, () => vacio),
  }
}

// False on the server and during hydration, true afterwards: lets pages avoid flashing the "empty" state before storage is read.
export const useHidratado = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
