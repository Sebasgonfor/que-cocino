'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { useRef, useState } from 'react'
import { canonizar, estadoIngrediente, type EstadoIngrediente } from '@/lib/recetas/estado'
import { norm } from '@/lib/recetas/normalizar'
import { categoriaNombre } from '@/lib/recetas/textos'
import type { Receta } from '@/lib/recetas/tipos'
import { AnilloCoincidencia } from './AnilloCoincidencia'
import { FotoReceta } from './FotoReceta'
import { IconoCerrar, IconoCheck, IconoCompartir, IconoCorazon, IconoPlay, IconoTemporizador } from './iconos'

type Props = { receta: Receta; ingredientes: string[]; onCerrar: () => void; onAviso?: (mensaje: string) => void }

const ORDEN: EstadoIngrediente[] = ['tienes', 'falta', 'opcional', 'basico']
const ETIQUETA: Record<EstadoIngrediente, string> = { tienes: 'Tienes', falta: 'Te falta', opcional: 'Opcional', basico: 'Básico' }

function Marca({ estado }: { estado: EstadoIngrediente }) {
  if (estado === 'tienes')
    return (
      <span className="grid size-[22px] flex-none place-items-center rounded-full bg-success text-white">
        <IconoCheck size={12} />
      </span>
    )
  if (estado === 'falta') return <span className="size-[22px] flex-none rounded-full border-2 border-warning" aria-hidden="true" />
  if (estado === 'opcional') return <span className="size-[22px] flex-none rounded-full border-2 border-separator" aria-hidden="true" />
  return <span className="grid size-[22px] flex-none place-items-center rounded-full bg-separator text-[13px] font-bold text-secondary" aria-hidden="true">–</span>
}

function BotonPronto({ etiqueta, children, className }: { etiqueta: string; children: React.ReactNode; className: string }) {
  return (
    <span className="group relative">
      <button type="button" aria-disabled="true" aria-label={etiqueta} title="Llega en la Fase 2" className={`cursor-not-allowed ${className}`}>
        {children}
      </button>
      <span role="tooltip" className="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded-lg bg-text px-2.5 py-1.5 text-[13px] font-medium text-bg opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
        Llega en la Fase 2
      </span>
    </span>
  )
}

export function DetalleReceta({ receta, ingredientes, onCerrar, onAviso }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null)
  const pasos = useRef<HTMLOListElement>(null)
  const [copiado, setCopiado] = useState(false)

  const tengo = canonizar(ingredientes, new Set(receta.ingredientes.map(g => norm(g.nombre))))
  const filas = receta.ingredientes
    .map(g => ({ ...g, estado: estadoIngrediente(g, tengo) }))
    .sort((a, b) => ORDEN.indexOf(a.estado) - ORDEN.indexOf(b.estado))
  const necesarios = filas.filter(f => f.estado === 'tienes' || f.estado === 'falta')
  const faltan = filas.filter(f => f.estado === 'falta').length
  const coincidencia = necesarios.length ? Math.round((100 * (necesarios.length - faltan)) / necesarios.length) : 0

  async function compartir() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: receta.nombre, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopiado(true)
        onAviso?.('Enlace copiado')
      }
    } catch {
      // Share sheet dismissed: nothing to report.
    }
  }

  return (
    <Dialog.Root open onOpenChange={abierto => !abierto && onCerrar()}>
      <Dialog.Portal>
        <Dialog.Overlay data-fondo-detalle className="anim-fade fixed inset-0 z-40 bg-black/35 backdrop-blur-xl backdrop-saturate-150" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={e => {
            e.preventDefault()
            titulo.current?.focus()
          }}
          onCloseAutoFocus={e => {
            e.preventDefault()
            ;[...document.querySelectorAll<HTMLElement>('[data-receta]')].find(el => el.dataset.receta === receta.id)?.focus()
          }}
          className="anim-sheet fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-bg focus:outline-none sm:inset-x-4 sm:bottom-auto sm:top-10 sm:mx-auto sm:max-h-[calc(100dvh-80px)] sm:max-w-[820px] sm:rounded-hero sm:shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
        >
          <div className="relative">
            <FotoReceta receta={receta} prioridad sizes="(min-width: 820px) 820px, 100vw" className="relative h-[280px] sm:h-[320px]" />
            {/* Light photos (white plates) hide the clear-glass buttons; this scrim keeps them readable. */}
            <div data-velo aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgba(0,0,0,0.45),rgba(0,0,0,0))]" />
            <div className="absolute inset-x-4 top-[calc(16px+env(safe-area-inset-top))] flex justify-between sm:top-[18px]">
              <Dialog.Close aria-label="Cerrar" className="glass-clear grid size-11 place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-apple active:scale-90">
                <IconoCerrar size={18} />
              </Dialog.Close>
              <div className="glass-clear flex gap-1 rounded-full p-1 shadow-[0_4px_14px_rgba(0,0,0,0.18)]">
                <BotonPronto etiqueta="Guardar en favoritas" className="grid size-9 place-items-center rounded-full text-white/70">
                  <IconoCorazon size={18} />
                </BotonPronto>
                <button type="button" onClick={compartir} aria-label={copiado ? 'Enlace copiado' : 'Compartir'} className="grid size-9 place-items-center rounded-full text-white transition-transform duration-200 ease-apple active:scale-90">
                  {copiado ? <IconoCheck size={18} /> : <IconoCompartir size={18} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 px-4 pb-32 pt-5 sm:gap-[22px] sm:px-7 sm:pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[14px] font-semibold text-secondary">{categoriaNombre[receta.categoria]}</span>
                <Dialog.Title asChild>
                  <h2 ref={titulo} tabIndex={-1} className="text-[30px] font-bold leading-[1.05] tracking-[-0.02em] focus:outline-none sm:text-[40px] sm:tracking-[-0.025em]">
                    {receta.nombre}
                  </h2>
                </Dialog.Title>
              </div>
              {ingredientes.length > 0 && (
                <div className="flex items-center gap-3 rounded-[18px] bg-surface py-2.5 pl-2.5 pr-4">
                  <AnilloCoincidencia valor={coincidencia} size={54} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[17px] font-semibold">{faltan ? `Te ${faltan === 1 ? 'falta 1' : `faltan ${faltan}`}` : 'Tienes todo'}</span>
                    <span className="text-[13px] text-secondary">Con {ingredientes.map(i => i.toLowerCase()).join(', ')}</span>
                  </div>
                </div>
              )}
            </div>

            <dl className="grid grid-cols-3 rounded-2xl bg-surface py-3.5">
              {[
                ['Tiempo', `${receta.tiempo} min`],
                ['Porciones', String(receta.porciones)],
                ['Dificultad', receta.dificultad === 'facil' ? 'Fácil' : 'Media'],
              ].map(([k, v], i) => (
                <div key={k} className={`flex flex-col items-center gap-0.5 ${i < 2 ? 'border-r border-separator' : ''}`}>
                  <dt className="text-[13px] text-secondary">{k}</dt>
                  <dd className="text-[20px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="grid items-start gap-5 md:grid-cols-2">
              <section className="flex flex-col gap-2">
                <h3 className="ml-4 text-[13px] uppercase tracking-[0.04em] text-secondary">Ingredientes</h3>
                <ul className="overflow-hidden rounded-[14px] bg-surface">
                  {filas.map(f => (
                    <li key={f.nombre} data-ingrediente={f.estado} className="flex items-center gap-3 border-b border-separator px-4 py-3 last:border-b-0">
                      <Marca estado={f.estado} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-[17px]">{f.nombre}</span>
                        <span className="text-[14px] text-secondary">{f.cantidad}</span>
                      </span>
                      <span className={`text-[13px] font-semibold ${f.estado === 'tienes' ? 'text-success-text' : f.estado === 'falta' ? 'text-text' : 'text-secondary'}`}>
                        {ETIQUETA[f.estado]}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="flex scroll-mt-6 flex-col gap-2">
                <h3 id="pasos-titulo" className="ml-4 text-[13px] uppercase tracking-[0.04em] text-secondary">Pasos</h3>
                <ol ref={pasos} aria-label="Pasos" tabIndex={-1} className="scroll-mt-6 overflow-hidden rounded-[14px] bg-surface focus:outline-none">
                  {receta.pasos.map((p, i) => (
                    <li key={i} className="flex gap-3 border-b border-separator px-4 py-3.5 last:border-b-0">
                      <span className={`grid size-[26px] flex-none place-items-center rounded-full text-[14px] font-bold ${i === 0 ? 'bg-accent text-white' : 'bg-separator text-text'}`}>{i + 1}</span>
                      <span className="text-[16px] leading-[1.4]">{p}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>

          <div className="glass sticky bottom-[calc(16px+env(safe-area-inset-bottom))] mx-auto -mt-24 mb-4 flex w-fit gap-2.5 rounded-full p-2">
            <button
              type="button"
              onClick={() => {
                pasos.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                pasos.current?.focus({ preventScroll: true })
              }}
              className="flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 text-[17px] font-semibold text-white transition-transform duration-200 ease-apple active:scale-95 sm:px-6"
            >
              <IconoPlay size={18} />
              Empezar a cocinar
            </button>
            <BotonPronto etiqueta="Temporizador" className="flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-[rgba(120,120,128,0.16)] px-4 text-[16px] font-semibold text-glass-ink/70 sm:px-5">
              <IconoTemporizador size={18} />
              <span className="hidden sm:inline">Temporizador</span>
            </BotonPronto>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
