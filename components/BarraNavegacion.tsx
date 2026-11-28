'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentType, SVGProps } from 'react'
import { useCompras } from '@/hooks/useCompras'
import { IconoCanasta, IconoCorazon, IconoLibro, IconoLista } from './iconos'

type Icono = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

const SECCIONES: { href: string; nombre: string; Icono: Icono }[] = [
  { href: '/', nombre: 'Recetas', Icono: IconoLibro },
  { href: '/despensa', nombre: 'Despensa', Icono: IconoCanasta },
  { href: '/favoritas', nombre: 'Favoritas', Icono: IconoCorazon },
  { href: '/compras', nombre: 'Compras', Icono: IconoLista },
]

const item =
  'flex flex-1 flex-col items-center gap-0.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium sm:flex-none sm:flex-row sm:gap-2 sm:h-11 sm:px-4 sm:text-[15px] transition-[transform,background-color] duration-200 ease-apple active:scale-95'

export function BarraNavegacion() {
  const ruta = usePathname()
  const { pendientes } = useCompras()

  return (
    <nav
      aria-label="Secciones"
      className="glass fixed inset-x-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 mx-auto flex h-[62px] max-w-md items-center justify-around rounded-full px-1.5 sm:inset-x-auto sm:left-1/2 sm:h-auto sm:max-w-none sm:-translate-x-1/2 sm:gap-1 sm:p-1.5"
    >
      {SECCIONES.map(({ href, nombre, Icono }) => {
        const activa = href === '/' ? ruta === '/' : ruta.startsWith(href)
        const cuenta = href === '/compras' ? pendientes : 0
        return (
          <Link
            key={href}
            href={href}
            aria-current={activa ? 'page' : undefined}
            className={`${item} ${activa ? 'bg-accent/15 font-semibold text-accent' : 'text-glass-ink hover:bg-accent/10'}`}
          >
            <span className="relative">
              <Icono size={20} />
              {cuenta > 0 && (
                <span aria-hidden="true" className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent-strong px-1 text-[10px] font-bold leading-none text-white">
                  {cuenta > 99 ? '99+' : cuenta}
                </span>
              )}
            </span>
            {nombre}
            {cuenta > 0 && <span className="sr-only">, {cuenta === 1 ? '1 pendiente' : `${cuenta} pendientes`}</span>}
          </Link>
        )
      })}
    </nav>
  )
}
