'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'

// Open recipe lives in ?receta= so Back closes it and the link can be shared.
export function useRecetaUrl() {
  const router = useRouter()
  const pathname = usePathname()
  const id = useSearchParams().get('receta')
  const empujado = useRef(false)

  useEffect(() => {
    if (!id) empujado.current = false
  }, [id])

  const abrir = useCallback(
    (nuevo: string) => {
      const p = new URLSearchParams(window.location.search)
      p.set('receta', nuevo)
      empujado.current = true
      router.push(`${pathname}?${p}`, { scroll: false })
    },
    [pathname, router],
  )

  const cerrar = useCallback(() => {
    if (empujado.current) {
      empujado.current = false
      router.back()
      return
    }
    const p = new URLSearchParams(window.location.search)
    p.delete('receta')
    const qs = p.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [pathname, router])

  return { id, abrir, cerrar }
}
