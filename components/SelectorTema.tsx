'use client'

import { useSyncExternalStore } from 'react'
import { IconoAuto, IconoLuna, IconoSol } from './iconos'

type Tema = 'sistema' | 'claro' | 'oscuro'

const CLAVE = 'tema'
const OPCIONES: { valor: Tema; nombre: string; Icono: typeof IconoSol }[] = [
  { valor: 'sistema', nombre: 'Automático', Icono: IconoAuto },
  { valor: 'claro', nombre: 'Claro', Icono: IconoSol },
  { valor: 'oscuro', nombre: 'Oscuro', Icono: IconoLuna },
]

// Runs in <head> before paint so a saved theme never flashes the other one.
export const SCRIPT_TEMA = `try{var t=localStorage.getItem('${CLAVE}');if(t==='claro')document.documentElement.dataset.theme='light';else if(t==='oscuro')document.documentElement.dataset.theme='dark'}catch(e){}`

const oyentes = new Set<() => void>()
const suscribir = (fn: () => void) => {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}
const leer = (): Tema => {
  const t = document.documentElement.dataset.theme
  return t === 'light' ? 'claro' : t === 'dark' ? 'oscuro' : 'sistema'
}

function aplicar(tema: Tema) {
  const raiz = document.documentElement
  if (tema === 'sistema') delete raiz.dataset.theme
  else raiz.dataset.theme = tema === 'claro' ? 'light' : 'dark'
  try {
    if (tema === 'sistema') localStorage.removeItem(CLAVE)
    else localStorage.setItem(CLAVE, tema)
  } catch {
    // Private mode or blocked storage: the choice still applies for this visit.
  }
  oyentes.forEach(fn => fn())
}

export function SelectorTema() {
  const actual = useSyncExternalStore(suscribir, leer, () => 'sistema' as Tema)
  return (
    <div role="radiogroup" aria-label="Tema" className="flex rounded-full bg-fill p-0.5">
      {OPCIONES.map(({ valor, nombre, Icono }) => {
        const activo = actual === valor
        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={activo}
            aria-label={nombre}
            title={nombre}
            onClick={() => aplicar(valor)}
            className={`grid size-9 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-200 ease-apple ${
              activo ? 'bg-surface text-text shadow-[0_1px_3px_rgba(0,0,0,0.15)]' : 'text-secondary hover:text-text'
            }`}
          >
            <Icono size={17} />
          </button>
        )
      })}
    </div>
  )
}
