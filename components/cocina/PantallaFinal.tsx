import type { Receta } from '@/lib/recetas/tipos'
import { FotoReceta } from '../FotoReceta'
import { IconoCerrar, IconoCheck, IconoReiniciar } from '../iconos'

type Props = { receta: Receta; minutos: number; onSalir: () => void; onVolver: () => void; onRepetir: () => void }

const boton = 'flex h-[52px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold transition-transform duration-200 ease-apple active:scale-95'

export function PantallaFinal({ receta, minutos, onSalir, onVolver, onRepetir }: Props) {
  const resumen = [
    ['Pasos', `${receta.pasos.length} de ${receta.pasos.length}`],
    ['Tu tiempo', `${minutos} min`],
    ['Porciones', String(receta.porciones)],
  ]
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(16px+env(safe-area-inset-top))] sm:justify-center sm:py-12">
      {/* Photo as a rounded card: no fade into the page, so it reads the same in light and dark. */}
      <div className="relative overflow-hidden rounded-hero shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
        <FotoReceta receta={receta} prioridad sizes="(min-width: 480px) 480px, 100vw" className="relative h-[240px] sm:h-[280px]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(0,0,0,0.4),rgba(0,0,0,0))]" />
        <button
          type="button"
          onClick={onSalir}
          aria-label="Cerrar"
          className="glass-clear absolute left-3 top-3 grid size-11 place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-apple active:scale-90"
        >
          <IconoCerrar size={18} />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center gap-6 text-center sm:flex-none">
        {/* Sits on the photo's bottom edge; the page-colored ring separates it from the image. */}
        <span className="relative -mt-[38px] grid size-[76px] place-items-center rounded-full bg-success text-white ring-[6px] ring-bg">
          <IconoCheck size={36} />
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[34px] font-bold tracking-[-0.02em]">¡Buen provecho!</h1>
          <p className="text-[17px] text-secondary">
            {receta.nombre}, listo en {minutos} {minutos === 1 ? 'minuto' : 'minutos'}.
          </p>
        </div>
        <dl className="grid w-full grid-cols-3 rounded-[18px] bg-surface py-3.5">
          {resumen.map(([k, v], i) => (
            <div key={k} className={`flex flex-col gap-0.5 ${i < 2 ? 'border-r border-separator' : ''}`}>
              <dt className="text-[13px] text-secondary">{k}</dt>
              <dd className="text-[19px] font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex w-full flex-col gap-2.5 pt-2 sm:mt-2">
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
