'use client'

import type { Resultado } from '@/lib/recetas/coincidencia'
import { faltanCorto, porciones } from '@/lib/recetas/textos'
import { AnilloCoincidencia } from './AnilloCoincidencia'
import { BotonFavorita } from './BotonFavorita'
import { FotoReceta } from './FotoReceta'

export const detalleCorto = (r: Resultado) =>
  r.coincidencia === null ? `${r.tiempo} min · ${porciones(r.porciones)}` : r.faltan.length ? `${r.tiempo} min · ${faltanCorto(r.faltan)}` : `${r.tiempo} min · Tienes todo`

export function TarjetaReceta({ receta, onAbrir }: { receta: Resultado; onAbrir: (id: string) => void }) {
  // The heart is a sibling of the card button (a button inside a button is invalid HTML).
  return (
    <div className="relative h-full transition-transform duration-200 ease-apple hover:-translate-y-0.5">
      <button
        type="button"
        data-receta={receta.id}
        onClick={() => onAbrir(receta.id)}
        className="flex h-full w-full flex-col overflow-hidden rounded-[18px] bg-surface text-left shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition-transform duration-200 ease-apple active:scale-[0.98] sm:rounded-card"
      >
        <FotoReceta receta={receta} sizes="(min-width: 1024px) 260px, 50vw" className="relative aspect-[4/3] w-full" />
        <span className="flex flex-1 items-start justify-between gap-2 px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3.5">
          <span className="flex min-w-0 flex-col gap-0.5 sm:gap-1.5">
            <span className="text-[15px] font-semibold leading-tight sm:text-[17px]">{receta.nombre}</span>
            <span className="line-clamp-2 text-[12px] text-secondary sm:text-[14px]">{detalleCorto(receta)}</span>
          </span>
          {receta.coincidencia !== null && <AnilloCoincidencia valor={receta.coincidencia} size={32} />}
        </span>
      </button>
      <BotonFavorita id={receta.id} nombre={receta.nombre} variante="tarjeta" className="absolute right-0.5 top-0.5" />
    </div>
  )
}
