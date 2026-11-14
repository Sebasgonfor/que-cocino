'use client'

import { motion } from 'motion/react'

const R = 13
const C = 2 * Math.PI * R

export function AnilloCoincidencia({ valor, size = 34 }: { valor: number; size?: number }) {
  const color = valor >= 67 ? 'var(--success)' : 'var(--warning)'
  return (
    <span role="img" aria-label={`Coincidencia ${valor}%`} className="relative grid flex-none place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 32 32" className="-rotate-90" aria-hidden="true">
        <circle cx="16" cy="16" r={R} fill="none" stroke="var(--separator)" strokeWidth="3.5" />
        <motion.circle
          cx="16"
          cy="16"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - valor / 100) }}
          transition={{ duration: 0.48, ease: [0.32, 0.72, 0, 1] }}
        />
      </svg>
      <span className="absolute text-[10px] font-bold tabular-nums">{valor}</span>
    </span>
  )
}
