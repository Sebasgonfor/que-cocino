'use client'

import { MotionConfig } from 'motion/react'
import Link from 'next/link'
import { useDespensa } from '@/hooks/useDespensa'
import { useHidratado } from '@/lib/almacen/almacen'
import { BuscadorIngredientes } from './BuscadorIngredientes'
import { botonPrimario, EstadoVacio } from './Estados'
import { IconoCanasta } from './iconos'

const MAX_EN_URL = 20 // Same limit the home screen and the API accept.

export function PantallaDespensa() {
  const hidratado = useHidratado()
  const { nombres, set } = useDespensa()
  const href = `/?${new URLSearchParams({ ingredientes: nombres.slice(0, MAX_EN_URL).join(',') })}`

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-1">
        <h2 className="text-[22px] font-bold tracking-[-0.01em] sm:text-[26px] sm:tracking-[-0.02em]">Tu despensa</h2>
        <p className="text-secondary">Guarda lo que siempre tienes en casa y te sugerimos qué cocinar con eso.</p>
      </div>
      <BuscadorIngredientes ingredientes={nombres} onCambiar={set} />
      <div aria-live="polite" className="flex flex-col gap-5">
        {hidratado &&
          (nombres.length === 0 ? (
            <EstadoVacio icono={<IconoCanasta size={26} />} titulo="Tu despensa está vacía" texto="Agrega los ingredientes que tienes arriba. Quedan guardados en este dispositivo." />
          ) : (
            <div className="anim-fade flex flex-wrap items-center gap-3">
              <Link href={href} className={botonPrimario}>
                Ver qué puedo cocinar
              </Link>
              <span className="text-[15px] text-secondary">
                {nombres.length} {nombres.length === 1 ? 'ingrediente guardado' : 'ingredientes guardados'}
              </span>
            </div>
          ))}
      </div>
    </MotionConfig>
  )
}
