'use client'

import type { Resultado } from '@/lib/recetas/coincidencia'
import { categoriaNombre, faltanCuenta, porciones } from '@/lib/recetas/textos'
import { BotonFavorita } from './BotonFavorita'
import { FotoReceta } from './FotoReceta'
import { IconoCheck } from './iconos'

export function RecetaDestacada({ receta, onAbrir }: { receta: Resultado; onAbrir: (id: string) => void }) {
  const completa = receta.coincidencia === 100
  return (
    <div className="relative">
      <button
        type="button"
        data-receta={receta.id}
        onClick={() => onAbrir(receta.id)}
        className="group relative block h-[230px] w-full overflow-hidden rounded-card text-left text-white shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-transform duration-200 ease-apple active:scale-[0.99] sm:h-[380px] sm:rounded-hero"
      >
        <FotoReceta receta={receta} prioridad sizes="(min-width: 1100px) 1100px, 100vw" className="absolute inset-0" />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.66)_100%)]" />
        {receta.coincidencia !== null && (
          <span
            className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold sm:left-5 sm:top-5 sm:px-3.5 sm:py-2 sm:text-[14px] ${completa ? 'text-[#1E7B34]' : 'text-[#1D1D1F]'}`}
          >
            {completa ? (
              <>
                <IconoCheck size={14} />
                Tienes todo
              </>
            ) : (
              `${receta.coincidencia}% · ${faltanCuenta(receta.faltan.length)}`
            )}
          </span>
        )}
        <span className="absolute inset-x-4 bottom-3.5 flex flex-wrap items-end justify-between gap-4 sm:inset-x-7 sm:bottom-6">
          <span className="flex flex-col gap-1 sm:gap-1.5">
            <span className="text-[12px] font-semibold uppercase tracking-[0.06em] opacity-90 sm:text-[13px]">
              {receta.coincidencia === null ? 'La más rápida' : 'Mejor coincidencia'}
            </span>
            <span className="text-[26px] font-bold leading-none tracking-[-0.02em] sm:text-[44px] sm:tracking-[-0.025em]">{receta.nombre}</span>
            <span className="text-[14px] opacity-90 sm:text-[16px]">
              {categoriaNombre[receta.categoria]} · {receta.tiempo} min · {porciones(receta.porciones)}
            </span>
          </span>
          <span className="hidden rounded-full bg-white px-5 py-3 text-[16px] font-semibold text-[#1D1D1F] transition-transform duration-200 ease-apple group-hover:scale-[1.03] sm:inline-block">
            Ver receta
          </span>
        </span>
      </button>
      <BotonFavorita id={receta.id} nombre={receta.nombre} variante="tarjeta" className="absolute right-1 top-1 sm:right-3 sm:top-3" />
    </div>
  )
}
