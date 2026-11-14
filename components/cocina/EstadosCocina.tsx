import Link from 'next/link'
import { IconoBuscar, IconoReiniciar } from '../iconos'

const contenedor = 'mx-auto flex min-h-dvh max-w-[1180px] flex-col px-4 pb-10 pt-6 sm:px-8 sm:pt-7'
const boton = 'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[17px] font-semibold transition-transform duration-200 ease-apple active:scale-95'

export function EsqueletoCocina() {
  return (
    <div role="status" aria-busy="true" aria-label="Cargando la receta" className={`${contenedor} gap-6`}>
      <div className="flex items-center gap-3">
        <div className="size-11 animate-pulse rounded-full bg-fill" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-3 w-20 animate-pulse rounded bg-fill" />
          <div className="h-5 w-48 max-w-full animate-pulse rounded bg-fill" />
        </div>
      </div>
      <div className="h-1.5 animate-pulse rounded-full bg-fill" />
      <div className="flex flex-col gap-4 pt-4">
        <div className="h-4 w-16 animate-pulse rounded bg-fill" />
        <div className="h-9 w-full animate-pulse rounded bg-fill" />
        <div className="h-9 w-3/4 animate-pulse rounded bg-fill" />
      </div>
    </div>
  )
}

function Mensaje({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <div className={`${contenedor} items-center justify-center`}>
      <div role="status" className="flex max-w-sm flex-col items-center gap-4 rounded-card bg-surface px-6 py-12 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-fill text-secondary">
          <IconoBuscar size={26} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-[20px] font-semibold">{titulo}</p>
          <p className="text-secondary">{texto}</p>
        </div>
        {children}
      </div>
    </div>
  )
}

export function NoDisponible() {
  return (
    <Mensaje titulo="Esa receta ya no está disponible" texto="Puede que el enlace sea antiguo.">
      <Link href="/" className={`${boton} bg-accent-strong text-white`}>
        Volver a las recetas
      </Link>
    </Mensaje>
  )
}

export function ErrorCocina({ onReintentar }: { onReintentar: () => void }) {
  return (
    <Mensaje titulo="No pudimos cargar la receta" texto="Revisa tu conexión e inténtalo de nuevo.">
      <button type="button" onClick={onReintentar} className={`${boton} bg-accent-strong text-white`}>
        <IconoReiniciar size={18} />
        Reintentar
      </button>
    </Mensaje>
  )
}
