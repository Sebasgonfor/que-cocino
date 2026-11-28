import type { ReactNode } from 'react'
import { IconoBuscar, IconoQuitar } from './iconos'

export function Esqueletos() {
  return (
    <div role="status" aria-busy="true" aria-label="Cargando recetas" className="flex flex-col gap-5 sm:gap-7">
      <div className="h-[230px] animate-pulse rounded-card bg-fill sm:h-[380px] sm:rounded-hero" />
      <div className="grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-[18px] bg-surface sm:rounded-card">
            <div className="aspect-[4/3] animate-pulse bg-fill" />
            <div className="flex flex-col gap-2 p-3 sm:p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-fill" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-fill" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

type PropsSinResultados = { ingredientes: string[]; onQuitar: (nombre: string) => void; hayFiltros?: boolean; onLimpiarFiltros?: () => void }

export function SinResultados({ ingredientes, onQuitar, hayFiltros = false, onLimpiarFiltros }: PropsSinResultados) {
  return (
    <div role="status" className="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-fill text-secondary">
        <IconoBuscar size={26} />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-[20px] font-semibold">{hayFiltros ? 'Ninguna receta cumple esos filtros' : 'Ninguna receta usa eso todavía'}</p>
        <p className="text-secondary">{hayFiltros ? 'Prueba con otra categoría o con más tiempo.' : 'Prueba quitando un ingrediente.'}</p>
      </div>
      {hayFiltros && onLimpiarFiltros && (
        <button type="button" onClick={onLimpiarFiltros} className="flex h-11 items-center rounded-full bg-accent-strong px-5 text-[15px] font-semibold text-white transition-transform duration-200 ease-apple active:scale-95">
          Limpiar filtros
        </button>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {ingredientes.map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onQuitar(n)}
            aria-label={`Quitar ${n}`}
            className="flex h-11 items-center gap-2 rounded-full bg-fill px-4 text-[15px] font-medium transition-transform duration-200 ease-apple active:scale-95"
          >
            {n}
            <IconoQuitar />
          </button>
        ))}
      </div>
    </div>
  )
}

export function ErrorRecetas({ onReintentar }: { onReintentar: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-12 text-center">
      <div className="flex flex-col gap-1">
        <p className="text-[20px] font-semibold">No pudimos cargar las recetas</p>
        <p className="text-secondary">Revisa tu conexión e inténtalo otra vez.</p>
      </div>
      <button
        type="button"
        onClick={onReintentar}
        className="h-11 rounded-full bg-accent px-6 text-[16px] font-semibold text-white transition-transform duration-200 ease-apple active:scale-95"
      >
        Reintentar
      </button>
    </div>
  )
}

// Empty states for the personal screens (favorites, pantry, shopping list).
export function EstadoVacio({ icono, titulo, texto, children }: { icono: ReactNode; titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div role="status" className="anim-fade flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-fill text-secondary">{icono}</span>
      <div className="flex max-w-md flex-col gap-1">
        <p className="text-[20px] font-semibold">{titulo}</p>
        <p className="text-secondary">{texto}</p>
      </div>
      {children}
    </div>
  )
}

export const botonPrimario =
  'inline-flex h-11 items-center justify-center rounded-full bg-accent-strong px-6 text-[16px] font-semibold text-white transition-transform duration-200 ease-apple active:scale-95'
