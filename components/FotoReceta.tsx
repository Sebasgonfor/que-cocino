'use client'

import { motion } from 'motion/react'
import Image from 'next/image'
import type { Receta } from '@/lib/recetas/tipos'
import { IconoLibro } from './iconos'

// Shared element between card and detail (layoutId 'receta-<id>').
export function FotoReceta({ receta, sizes, prioridad = false, className = '' }: { receta: Receta; sizes: string; prioridad?: boolean; className?: string }) {
  return (
    <motion.div layoutId={`receta-${receta.id}`} className={`overflow-hidden bg-fill ${className}`} transition={{ duration: 0.48, ease: [0.32, 0.72, 0, 1] }}>
      {receta.imagen ? (
        <Image src={receta.imagen} alt={`Foto de ${receta.nombre}`} fill sizes={sizes} loading={prioridad ? 'eager' : 'lazy'} fetchPriority={prioridad ? 'high' : 'auto'} className="object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,var(--fill),var(--surface))] text-secondary">
          <IconoLibro size={36} className="opacity-40" />
        </div>
      )}
    </motion.div>
  )
}
