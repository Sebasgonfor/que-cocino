'use client'

import { useFavoritas } from '@/hooks/useFavoritas'
import { IconoCorazon } from './iconos'

type Props = { id: string; nombre?: string; variante?: 'tarjeta' | 'detalle'; className?: string }

export function BotonFavorita({ id, nombre, variante = 'detalle', className = '' }: Props) {
  const { estaEn, alternar } = useFavoritas()
  const activa = estaEn(id)
  const etiqueta = activa ? (nombre ? `Quitar ${nombre} de favoritas` : 'Quitar de favoritas') : nombre ? `Guardar ${nombre} en favoritas` : 'Guardar en favoritas'

  if (variante === 'detalle') {
    return (
      <button type="button" aria-pressed={activa} aria-label={etiqueta} onClick={() => alternar(id)} className={`grid size-9 place-items-center rounded-full text-white transition-transform duration-200 ease-apple active:scale-90 ${className}`}>
        <IconoCorazon size={18} fill={activa ? 'currentColor' : 'none'} />
      </button>
    )
  }
  // The 44px target is transparent; the visible disc is smaller. Dark scrim keeps the white icon >=3:1 on light photos.
  return (
    <button type="button" aria-pressed={activa} aria-label={etiqueta} onClick={() => alternar(id)} className={`group/fav grid size-11 place-items-center ${className}`}>
      <span className={`grid size-9 place-items-center rounded-full backdrop-blur-sm transition-[transform,background-color,color] duration-200 ease-apple group-active/fav:scale-90 ${activa ? 'bg-white text-[#c4001a]' : 'bg-black/50 text-white'}`}>
        <IconoCorazon size={18} fill={activa ? 'currentColor' : 'none'} />
      </span>
    </button>
  )
}
