'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { canon, norm } from '@/lib/recetas/normalizar'
import { capitalizar } from '@/lib/recetas/textos'
import { IconoBuscar, IconoQuitar } from './iconos'
import { IconoIngrediente } from './IconoIngrediente'

const ATAJOS = ['Huevo', 'Arroz', 'Tomate']
const MAX_SUGERENCIAS = 6
const MAX_INGREDIENTES = 20

type Props = { ingredientes: string[]; onCambiar: (siguiente: string[]) => void }


export function BuscadorIngredientes({ ingredientes, onCambiar }: Props) {
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(-1)
  const [sacudir, setSacudir] = useState<string | null>(null)
  const [conocidos, setConocidos] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)
  const quieto = useReducedMotion()
  const id = useId()

  useEffect(() => {
    fetch('/api/ingredientes').then(r => (r.ok ? r.json() : [])).then(setConocidos).catch(() => setConocidos([]))
  }, [])

  // Same singular rule as the API, so "Huevos" and "huevo" are one chip.
  const nombresConocidos = new Set(conocidos.map(norm))
  const clave = (s: string) => canon(s, nombresConocidos)
  const elegidos = new Set(ingredientes.map(clave))
  const q = norm(texto)
  const sugerencias = q ? conocidos.filter(n => norm(n).includes(q) && !elegidos.has(clave(n))).slice(0, MAX_SUGERENCIAS) : []
  const listaVisible = abierto && sugerencias.length > 0

  // Accepts "huevos, arroz": the API splits on commas, so the chips must too.
  function agregar(entrada: string) {
    const siguiente = [...ingredientes]
    for (const parte of entrada.split(',')) {
      const limpio = parte.trim().replace(/\s+/g, ' ')
      if (!limpio) continue
      const repetido = siguiente.find(i => clave(i) === clave(limpio))
      if (repetido) setSacudir(repetido)
      else if (siguiente.length < MAX_INGREDIENTES) siguiente.push(conocidos.find(n => clave(n) === clave(limpio)) ?? capitalizar(limpio))
    }
    if (siguiente.length !== ingredientes.length) onCambiar(siguiente)
    setTexto('')
    setActivo(-1)
  }

  // Enter with the list open and nothing highlighted takes the best suggestion, so "hue" becomes "Huevo".
  const mejorSugerencia = () =>
    sugerencias.find(n => norm(n) === q) ?? sugerencias.find(n => norm(n).startsWith(q)) ?? sugerencias[0]

  const quitar = (nombre: string) => onCambiar(ingredientes.filter(i => i !== nombre))

  function teclas(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' && sugerencias.length) {
      e.preventDefault()
      setAbierto(true)
      setActivo(a => (a + 1) % sugerencias.length)
    } else if (e.key === 'ArrowUp' && sugerencias.length) {
      e.preventDefault()
      setAbierto(true)
      setActivo(a => (a <= 0 ? sugerencias.length - 1 : a - 1))
    } else if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      agregar(listaVisible ? (activo >= 0 ? sugerencias[activo] : mejorSugerencia()) : texto)
    } else if (e.key === 'Escape') {
      if (listaVisible) setAbierto(false)
      else setTexto('')
      setActivo(-1)
    } else if (e.key === 'Backspace' && !texto && ingredientes.length) {
      quitar(ingredientes[ingredientes.length - 1])
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <label htmlFor={`${id}-input`} className="sr-only">
          Ingredientes que tienes
        </label>
        <div className="flex h-12 items-center gap-2.5 rounded-xl bg-fill px-3.5 transition-shadow duration-200 ease-apple focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_35%,transparent)]">
          <IconoBuscar size={18} className="flex-none text-secondary" />
          <input
            ref={input}
            id={`${id}-input`}
            type="text"
            role="combobox"
            aria-expanded={listaVisible}
            aria-controls={`${id}-lista`}
            aria-autocomplete="list"
            aria-activedescendant={listaVisible && activo >= 0 ? `${id}-op-${activo}` : undefined}
            aria-describedby={`${id}-ayuda`}
            autoComplete="off"
            enterKeyHint="done"
            maxLength={40}
            value={texto}
            placeholder="Agrega lo que tienes en la nevera"
            onChange={e => {
              setTexto(e.target.value)
              setAbierto(true)
              setActivo(-1)
            }}
            onKeyDown={teclas}
            onBlur={() => setAbierto(false)}
            className="min-w-0 flex-1 bg-transparent text-[17px] text-text placeholder:text-placeholder focus:outline-none"
          />
        </div>
        <AnimatePresence>
          {listaVisible && (
            <motion.ul
              id={`${id}-lista`}
              role="listbox"
              aria-label="Sugerencias"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
              className="absolute inset-x-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-2xl bg-surface py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.16)]"
            >
              {sugerencias.map((n, i) => (
                <li
                  key={n}
                  id={`${id}-op-${i}`}
                  role="option"
                  aria-selected={i === activo}
                  onMouseDown={e => {
                    e.preventDefault()
                    agregar(n)
                  }}
                  onMouseEnter={() => setActivo(i)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 px-4 text-[17px] ${i === activo ? 'bg-accent/12' : ''}`}
                >
                  <IconoIngrediente nombre={n} />
                  {n}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {ingredientes.map(n => (
            <motion.button
              key={n}
              layout={!quieto}
              type="button"
              aria-label={`Quitar ${n}`}
              onClick={() => {
                quitar(n)
                input.current?.focus()
              }}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={sacudir === n && !quieto ? { opacity: 1, scale: 1, x: [0, -6, 6, -4, 4, 0] } : { opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
              onAnimationComplete={() => sacudir === n && setSacudir(null)}
              className="flex h-9 items-center gap-2 rounded-full bg-surface px-3 text-[15px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-surface/80"
            >
              <IconoIngrediente nombre={n} />
              {n}
              <IconoQuitar />
            </motion.button>
          ))}
        </AnimatePresence>
        {ingredientes.length === 0 &&
          ATAJOS.map(n => (
            <button
              key={n}
              type="button"
              onClick={() => agregar(n)}
              className="flex h-9 items-center gap-2 rounded-full border border-dashed border-secondary/50 px-3 text-[15px] font-medium text-secondary transition-colors duration-200 hover:border-accent hover:text-accent"
            >
              <IconoIngrediente nombre={n} />
              {n}
            </button>
          ))}
        <span id={`${id}-ayuda`} className="ml-1 text-[13px] text-secondary">
          {ingredientes.length === 0 ? 'Prueba con estos o escribe los tuyos. ' : ''}
          Sal, pimienta, aceite, agua y azúcar ya se asumen.
        </span>
      </div>
    </div>
  )
}
