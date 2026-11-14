import type { Receta } from '@/lib/recetas/tipos'
import { FotoReceta } from '../FotoReceta'
import { IconoCerrar, IconoCheck, IconoReiniciar } from '../iconos'

type Props = { receta: Receta; minutos: number; onSalir: () => void; onVolver: () => void; onRepetir: () => void }

const boton = 'flex h-[52px] items-center justify-center gap-2 rounded-full text-[17px] font-semibold transition-transform duration-200 ease-apple active:scale-95'

export function PantallaFinal({ receta, minutos, onSalir, onVolver, onRepetir }: Props) {
  const total = [
    ['Pasos', `${receta.pasos.length} de ${receta.pasos.length}`],
    ['Tiempo', `${receta.tiempo} min`],
    ['Porciones', String(receta.porciones)],
  ]
  return (
    <div className="mx-auto flex min-h-dvh max-w-[520px] flex-col">
      <div className="relative">
        <FotoReceta receta={receta} prioridad sizes="(min-width: 520px) 520px, 100vw" className="relative h-[260px] sm:h-[320px]" />
        {/* Fades the photo into the page color so the text below never sits on the image. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0)_30%,rgba(0,0,0,0)_60%,var(--bg)_100%)]" />
        <button type="button" onClick={onSalir} aria-label="Cerrar" className="glass-clear absolute left-4 top-[calc(16px+env(safe-area-inset-top))] grid size-11 place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-apple active:scale-90">
          <IconoCerrar size={18} />
        </button>
      </div>

      <div className="-mt-10 flex flex-1 flex-col items-center gap-5 px-4 pb-[calc(24px+env(safe-area-inset-bottom))] text-center">
        <span className="relative grid size-[76px] place-items-center rounded-full bg-success text-white shadow-[0_0_0_8px_color-mix(in_srgb,var(--success)_18%,transparent)]">
          <IconoCheck size={38} />
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[34px] font-bold tracking-[-0.02em]">¡Buen provecho!</h1>
          <p className="text-[17px] text-secondary">
            {receta.nombre}: {minutos} {minutos === 1 ? 'minuto' : 'minutos'} desde que empezaste.
          </p>
        </div>
        <dl className="grid w-full grid-cols-3 rounded-[18px] bg-surface py-3.5">
          {total.map(([k, v], i) => (
            <div key={k} className={`flex flex-col gap-0.5 ${i < 2 ? 'border-r border-separator' : ''}`}>
              <dt className="text-[13px] text-secondary">{k}</dt>
              <dd className="text-[19px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex w-full flex-col gap-2.5 pt-4">
          <button type="button" onClick={onVolver} className={`${boton} bg-accent-strong text-white`}>
            Volver a las recetas
          </button>
          <button type="button" onClick={onRepetir} className={`${boton} bg-surface`}>
            <IconoReiniciar size={18} />
            Cocinar otra vez
          </button>
        </div>
      </div>
    </div>
  )
}
