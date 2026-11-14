'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePantallaEncendida, useVoz } from '@/hooks/useAjustesCocina'
import { useTemporizadores, type Temporizador } from '@/hooks/useTemporizadores'
import { avisarFin, prepararAudio } from '@/lib/cocina/avisos'
import { etiquetaTemporizador, ingredientesDelPaso, partirPaso } from '@/lib/cocina/pasos'
import { detectarTiempos } from '@/lib/cocina/tiempos'
import type { Receta } from '@/lib/recetas/tipos'
import { ErrorCocina, EsqueletoCocina, NoDisponible } from './cocina/EstadosCocina'
import { PantallaFinal } from './cocina/PantallaFinal'
import { PildorasTemporizador } from './cocina/PildorasTemporizador'
import { TarjetaTemporizador } from './cocina/TarjetaTemporizador'
import { IconoIngrediente } from './IconoIngrediente'
import { IconoCampana, IconoChevronDer, IconoChevronIzq, IconoCerrar, IconoCheck, IconoSol, IconoTemporizador, IconoVoz } from './iconos'

type Carga = { estado: 'cargando' } | { estado: 'listo'; receta: Receta } | { estado: 'noexiste' } | { estado: 'error' }

export function ModoCocina({ id }: { id: string }) {
  const [carga, setCarga] = useState<Carga>({ estado: 'cargando' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const control = new AbortController()
    fetch(`/api/recetas/${encodeURIComponent(id)}`, { signal: control.signal })
      .then(async r => {
        if (r.status === 404) return setCarga({ estado: 'noexiste' })
        if (!r.ok) throw new Error(String(r.status))
        setCarga({ estado: 'listo', receta: await r.json() })
      })
      .catch(e => {
        if (e?.name !== 'AbortError') setCarga({ estado: 'error' })
      })
    return () => control.abort()
  }, [id, intento])

  if (carga.estado === 'cargando') return <EsqueletoCocina />
  if (carga.estado === 'noexiste') return <NoDisponible />
  if (carga.estado === 'error') {
    return (
      <ErrorCocina
        onReintentar={() => {
          setCarga({ estado: 'cargando' })
          setIntento(n => n + 1)
        }}
      />
    )
  }
  return <Cocinando receta={carga.receta} />
}

const UMBRAL_DESLIZAR = 60
const ajuste = 'flex h-11 flex-none items-center justify-center gap-2 rounded-full text-[14px] font-semibold transition-transform duration-200 ease-apple active:scale-95 max-sm:w-11 sm:px-3.5'

function Cocinando({ receta }: { receta: Receta }) {
  const router = useRouter()
  const total = receta.pasos.length
  const [paso, setPaso] = useState(0)
  const [inicio, setInicio] = useState(() => Date.now())
  const [minutos, setMinutos] = useState<number | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const pantalla = usePantallaEncendida()
  const voz = useVoz()
  const toque = useRef<{ x: number; y: number } | null>(null)

  const alTerminar = useCallback((t: Temporizador) => {
    setAviso(`¡Tiempo! Terminó «${t.etiqueta}».`)
    avisarFin()
  }, [])
  const { temporizadores, crear, iniciar, alternar, sumar, reiniciar, quitar } = useTemporizadores(alTerminar)

  // One timer per detected duration, created idle so the card shows it before anyone taps.
  useEffect(() => {
    const texto = receta.pasos[paso]
    const base = etiquetaTemporizador(texto, paso + 1)
    detectarTiempos(texto).forEach((t, j) => crear({ id: `p${paso}-${j}`, etiqueta: j ? `${base} (${j + 1})` : base, paso, total: t.segundos }))
  }, [receta, paso, inicio, crear])

  const ir = useCallback((n: number) => {
    setPaso(Math.min(Math.max(n, 0), total - 1))
    voz.parar()
  }, [total, voz])

  const arrancar = useCallback((tid: string) => {
    prepararAudio()
    iniciar(tid)
  }, [iniciar])
  const alternarConAudio = useCallback((tid: string) => {
    prepararAudio()
    alternar(tid)
  }, [alternar])

  const delPaso = temporizadores.filter(t => t.paso === paso)
  const pildoras = temporizadores.filter(t => t.estado === 'corriendo' && t.paso !== paso)

  useEffect(() => {
    if (minutos !== null) return
    const alTeclear = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight') ir(paso + 1)
      else if (e.key === 'ArrowLeft') ir(paso - 1)
      else if (e.key === ' ' && delPaso[0] && !(e.target as HTMLElement | null)?.closest('button, a, input, textarea, select, [role="button"]')) {
        e.preventDefault()
        alternarConAudio(delPaso[0].id)
      }
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [minutos, paso, delPaso, ir, alternarConAudio])

  const salir = () => (window.history.length > 1 ? router.back() : router.push('/'))
  const terminar = () => {
    voz.parar()
    setMinutos(Math.max(1, Math.round((Date.now() - inicio) / 60_000)))
  }
  const repetir = () => {
    temporizadores.forEach(t => quitar(t.id))
    setMinutos(null)
    setAviso(null)
    setPaso(0)
    setInicio(Date.now())
  }

  if (minutos !== null) return <PantallaFinal receta={receta} minutos={minutos} onSalir={salir} onVolver={() => router.push('/')} onRepetir={repetir} />

  const texto = receta.pasos[paso]
  const ultimo = paso === total - 1
  const ingredientes = ingredientesDelPaso(receta.ingredientes, texto)

  return (
    <div
      onPointerDown={e => {
        if (e.pointerType !== 'mouse') toque.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={e => {
        const t = toque.current
        toque.current = null
        if (!t) return
        const dx = e.clientX - t.x
        if (Math.abs(dx) > UMBRAL_DESLIZAR && Math.abs(dx) > Math.abs(e.clientY - t.y) * 1.5) ir(paso + (dx < 0 ? 1 : -1))
      }}
      onPointerCancel={() => (toque.current = null)}
      className="mx-auto flex min-h-dvh max-w-[1180px] touch-pan-y flex-col gap-4 px-4 pb-36 pt-[calc(16px+env(safe-area-inset-top))] sm:gap-[22px] sm:px-8 sm:pt-7"
    >
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <button type="button" onClick={salir} aria-label="Salir del modo cocina" className="grid size-11 flex-none place-items-center rounded-full bg-surface transition-transform duration-200 ease-apple active:scale-90">
            <IconoCerrar size={18} />
          </button>
          <div className="flex min-w-0 flex-1 flex-col gap-px sm:gap-0.5">
            <span className="text-[12px] font-semibold text-secondary sm:text-[13px]">
              Paso {paso + 1} de {total}
            </span>
            <h1 className="truncate text-[17px] font-bold sm:text-[20px] sm:tracking-[-0.01em]">{receta.nombre}</h1>
          </div>
          {pantalla.soportado && (
            <button type="button" onClick={pantalla.alternar} aria-pressed={pantalla.activa} className={`${ajuste} ${pantalla.activa ? 'bg-success/15 text-success-text' : 'bg-fill text-text'}`}>
              <IconoSol size={16} />
              <span className="max-sm:sr-only">Pantalla encendida</span>
            </button>
          )}
          {voz.soportado && (
            <button type="button" onClick={() => (voz.leyendo ? voz.parar() : voz.leer(texto))} aria-pressed={voz.leyendo} className={`${ajuste} ${voz.leyendo ? 'bg-accent/20 text-link' : 'bg-fill text-text'}`}>
              <IconoVoz size={16} />
              <span className="max-sm:sr-only">Leer en voz alta</span>
            </button>
          )}
        </div>
        <PildorasTemporizador temporizadores={pildoras} onIr={ir} />
      </header>

      <div
        role="progressbar"
        aria-label="Progreso de la receta"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={paso + 1}
        className="grid gap-[5px] sm:gap-1.5"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {receta.pasos.map((_, i) => (
          <span key={i} className={`h-1 rounded-full sm:h-[5px] ${i <= paso ? 'bg-accent-strong' : 'bg-separator'}`} />
        ))}
      </div>

      <div role="alert" className="empty:hidden">
        {aviso && (
          <div className="flex items-center gap-3 rounded-[18px] border border-warning/40 bg-warning/15 py-1.5 pl-3.5 pr-1.5 text-warning-text">
            <IconoCampana size={22} className="flex-none" />
            <span className="flex-1 text-[15px] font-semibold leading-[1.35]">{aviso}</span>
            <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar aviso" className="grid size-11 flex-none place-items-center rounded-full">
              <IconoCerrar size={16} />
            </button>
          </div>
        )}
      </div>

      <div key={`${paso}-${inicio}`} className="anim-paso grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-7 lg:gap-y-6">
        <span className="mt-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-strong lg:col-start-1 lg:mt-3 lg:text-[14px]">
          Paso {paso + 1}
          {ultimo && ' · último'}
        </span>
        <p className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] lg:col-start-1 lg:text-[48px] lg:leading-[1.12] lg:tracking-[-0.025em]">
          {partirPaso(texto).map((trozo, i) =>
            'indice' in trozo ? (
              <button
                key={i}
                type="button"
                onClick={() => arrancar(`p${paso}-${trozo.indice}`)}
                title={`Iniciar temporizador de ${trozo.texto}`}
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent/20 px-3 text-[21px] font-bold tracking-[-0.01em] text-link transition-transform duration-200 ease-apple [vertical-align:3px] active:scale-95 lg:h-12 lg:gap-2 lg:px-4 lg:text-[30px] lg:[vertical-align:6px]"
              >
                <IconoTemporizador size={20} />
                {trozo.texto}
              </button>
            ) : (
              trozo.texto
            ),
          )}
        </p>

        {ingredientes.length > 0 && (
          <section className="flex flex-col gap-2.5 lg:col-start-1">
            <h2 id="en-este-paso" className="text-[13px] uppercase tracking-[0.04em] text-secondary">
              En este paso
            </h2>
            <ul aria-labelledby="en-este-paso" className="flex flex-wrap gap-1.5 lg:gap-2">
              {ingredientes.map(i => (
                <li key={i.nombre} className="flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-[14px] font-medium lg:h-10 lg:gap-2 lg:px-3.5 lg:text-[16px]">
                  <IconoIngrediente nombre={i.nombre} size={16} />
                  <span>
                    {i.nombre}
                    <span className="text-secondary">{` · ${i.cantidad}`}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {delPaso.length > 0 && (
          <div className="flex flex-col gap-3.5 lg:col-start-2 lg:row-span-4 lg:row-start-1">
            {delPaso.map(t => (
              <TarjetaTemporizador key={t.id} t={t} onAlternar={() => alternarConAudio(t.id)} onSumar={() => sumar(t.id, 60)} onReiniciar={() => reiniciar(t.id)} />
            ))}
          </div>
        )}

        {!ultimo && (
          <div className="flex items-center gap-3 rounded-[18px] bg-surface px-4 py-3 lg:col-start-1 lg:gap-3.5 lg:py-4">
            <span className="grid size-[26px] flex-none place-items-center rounded-full bg-separator text-[13px] font-bold lg:size-[30px] lg:text-[14px]">{paso + 2}</span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[13px] text-secondary">Después</span>
              <span className="text-[15px] lg:text-[17px]">{receta.pasos[paso + 1]}</span>
            </div>
          </div>
        )}
      </div>

      <nav aria-label="Pasos" className="glass fixed inset-x-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-[1fr_1.6fr] gap-2 rounded-full p-[7px] sm:flex sm:w-fit sm:max-w-none sm:items-center sm:gap-2.5 sm:p-2">
        <button
          type="button"
          onClick={() => ir(paso - 1)}
          disabled={paso === 0}
          className="flex h-[50px] items-center justify-center gap-1.5 rounded-full bg-[rgba(120,120,128,0.24)] text-[16px] font-semibold text-glass-ink transition-transform duration-200 ease-apple active:scale-95 disabled:opacity-40 sm:h-[52px] sm:px-[22px] sm:text-[17px]"
        >
          <IconoChevronIzq size={16} />
          Anterior
        </button>
        {ultimo ? (
          <button type="button" onClick={terminar} className="flex h-[50px] items-center justify-center gap-1.5 rounded-full bg-success text-[16px] font-semibold text-[#00210b] transition-transform duration-200 ease-apple active:scale-95 sm:h-[52px] sm:px-7 sm:text-[17px]">
            <IconoCheck size={16} />
            Terminé
          </button>
        ) : (
          <button type="button" onClick={() => ir(paso + 1)} className="flex h-[50px] items-center justify-center gap-1.5 rounded-full bg-accent-strong text-[16px] font-semibold text-white transition-transform duration-200 ease-apple active:scale-95 sm:h-[52px] sm:px-7 sm:text-[17px]">
            Siguiente paso
            <IconoChevronDer size={16} />
          </button>
        )}
        <span className="hidden whitespace-nowrap pl-1 pr-3 text-[13px] text-glass-ink/70 sm:block">← → para moverte</span>
      </nav>
    </div>
  )
}
