import Link from 'next/link'
import type { ComponentType, SVGProps } from 'react'
import { IconoCanasta, IconoCorazon, IconoLibro, IconoLista } from './iconos'

type Seccion = 'recetas' | 'despensa' | 'favoritas' | 'compras'
type Icono = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

const SECCIONES: { id: Seccion; nombre: string; Icono: Icono }[] = [
  { id: 'recetas', nombre: 'Recetas', Icono: IconoLibro },
  { id: 'despensa', nombre: 'Despensa', Icono: IconoCanasta },
  { id: 'favoritas', nombre: 'Favoritas', Icono: IconoCorazon },
  { id: 'compras', nombre: 'Compras', Icono: IconoLista },
]

const item =
  'flex flex-1 flex-col items-center gap-0.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium sm:flex-none sm:flex-row sm:gap-2 sm:h-11 sm:px-4 sm:text-[15px] transition-[transform,background-color] duration-200 ease-apple'

export function BarraNavegacion({ activa }: { activa: Seccion }) {
  return (
    <nav
      aria-label="Secciones"
      className="glass fixed inset-x-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 mx-auto flex h-[62px] max-w-md items-center justify-around rounded-full px-1.5 sm:inset-x-auto sm:left-1/2 sm:h-auto sm:max-w-none sm:-translate-x-1/2 sm:gap-1 sm:p-1.5"
    >
      {SECCIONES.map(({ id, nombre, Icono }) =>
        id === activa ? (
          <Link key={id} href="/" aria-current="page" className={`${item} bg-accent/15 font-semibold text-accent`}>
            <Icono size={20} />
            {nombre}
          </Link>
        ) : (
          <span key={id} className="group relative flex flex-1 justify-center sm:flex-none">
            <button type="button" aria-disabled="true" aria-describedby={`pronto-${id}`} className={`${item} cursor-not-allowed text-glass-ink/70`}>
              <Icono size={20} />
              {nombre}
            </button>
            <span
              id={`pronto-${id}`}
              role="tooltip"
              className="pointer-events-none absolute bottom-full mb-2 whitespace-nowrap rounded-lg bg-text px-2.5 py-1.5 text-[13px] font-medium text-bg opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              Llega en la Fase 2
            </span>
          </span>
        ),
      )}
    </nav>
  )
}
