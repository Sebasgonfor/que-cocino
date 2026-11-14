'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'

export function Aviso({ mensaje, onOcultar }: { mensaje: string | null; onOcultar: () => void }) {
  useEffect(() => {
    if (!mensaje) return
    const t = setTimeout(onOcultar, 3500)
    return () => clearTimeout(t)
  }, [mensaje, onOcultar])

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 top-[calc(16px+env(safe-area-inset-top))] z-[60] flex justify-center">
      <AnimatePresence>
        {mensaje && (
          <motion.p
            key={mensaje}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
            className="rounded-full bg-text px-4 py-2.5 text-[15px] font-medium text-bg shadow-[0_10px_30px_rgba(0,0,0,0.2)]"
          >
            {mensaje}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
