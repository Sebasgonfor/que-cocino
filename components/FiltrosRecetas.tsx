'use client'

import { useEffect, useState } from 'react'
import type { FiltrosUi } from '@/hooks/useRecetas'
import { CATEGORIAS } from '@/lib/recetas/filtros'
import { categoriaNombre } from '@/lib/recetas/textos'
import type { Categoria } from '@/lib/recetas/tipos'

type Props = { filtros: FiltrosUi; onCambiar: (siguiente: FiltrosUi) => void }
type CategoriaApi = { id: Categoria; nombre: string; total: number }

const TIEMPOS = [
  { minutos: 15, etiqueta: 'Hasta 15 min' },
  { minutos: 30, etiqueta: 'Hasta 30 min' },
  { minutos: 60, etiqueta: 'Hasta 1 h' },
]

// Used until /api/categorias answers, and when it fails: the filters must never disappear.
const RESPALDO: CategoriaApi[] = CATEGORIAS.map(id => ({ id, nombre: categoriaNombre[id], total: 1 }))

const chip = 'flex h-11 flex-none items-center rounded-full px-4 text-[15px] font-medium transition-[transform,background-color] duration-200 ease-apple active:scale-95'

export function FiltrosRecetas({ filtros, onCambiar }: Props) {
  const [categorias, setCategorias] = useState<CategoriaApi[]>(RESPALDO)

  useEffect(() => {
    const control = new AbortController()
    fetch('/api/categorias', { signal: control.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((lista: CategoriaApi[]) => setCategorias(lista.filter(c => c.total > 0)))
      .catch(() => {
        // Keep the fallback list.
      })
    return () => control.abort()
  }, [])

  const activo = Boolean(filtros.categoria || filtros.tiempoMax)

  function alternar<K extends keyof FiltrosUi>(clave: K, valor: NonNullable<FiltrosUi[K]>) {
    const { [clave]: actual, ...resto } = filtros
    onCambiar(actual === valor ? resto : { ...resto, [clave]: valor })
  }

  const estilo = (marcado: boolean) => `${chip} ${marcado ? 'bg-accent-strong text-white' : 'bg-surface hover:bg-fill'}`

  return (
    <div role="group" aria-label="Filtros" className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {categorias.map(c => (
        <button key={c.id} type="button" aria-pressed={filtros.categoria === c.id} onClick={() => alternar('categoria', c.id)} className={estilo(filtros.categoria === c.id)}>
          {c.nombre}
        </button>
      ))}
      <span aria-hidden="true" className="h-6 w-px flex-none bg-separator" />
      {TIEMPOS.map(t => (
        <button key={t.minutos} type="button" aria-pressed={filtros.tiempoMax === t.minutos} onClick={() => alternar('tiempoMax', t.minutos)} className={estilo(filtros.tiempoMax === t.minutos)}>
          {t.etiqueta}
        </button>
      ))}
      {activo && (
        <button type="button" onClick={() => onCambiar({})} className={`${chip} text-accent hover:bg-fill`}>
          Limpiar filtros
        </button>
      )}
    </div>
  )
}
