import type { Temporizador } from '@/hooks/useTemporizadores'
import { formatearTiempo, tiempoHablado } from '@/lib/cocina/pasos'
import { IconoPausa, IconoPlay, IconoReiniciar } from '../iconos'

type Props = {
  t: Temporizador
  onAlternar: () => void
  onSumar: () => void
  onReiniciar: () => void
}

const ESTADO = { listo: 'Listo', corriendo: 'Corriendo', pausado: 'En pausa', terminado: '¡Terminó!' } as const
const TEXTO_BOTON = { listo: 'Iniciar', corriendo: 'Pausar', pausado: 'Reanudar', terminado: 'Otra vez' } as const

const secundario = 'grid size-11 flex-none place-items-center rounded-full bg-fill text-[15px] font-semibold transition-transform duration-200 ease-apple active:scale-90 lg:size-[52px]'

export function TarjetaTemporizador({ t, onAlternar, onSumar, onReiniciar }: Props) {
  const fraccion = t.total ? t.restante / t.total : 0
  const color = t.estado === 'terminado' ? 'var(--success-text)' : t.estado === 'corriendo' && t.restante <= 60 ? 'var(--warning-text)' : 'var(--accent-strong)'
  const pausa = t.estado === 'corriendo'

  return (
    <section aria-label={`Temporizador ${t.etiqueta}`} className="flex items-center gap-4 rounded-[24px] bg-surface p-4 lg:flex-col lg:gap-5 lg:rounded-hero lg:px-6 lg:pb-6 lg:pt-7">
      <div className="relative size-28 flex-none lg:size-[236px]">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--separator)" className="[stroke-width:9] lg:[stroke-width:6]" />
          <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fraccion} className="[stroke-width:9] lg:[stroke-width:6]" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span role="timer" aria-label={`${t.etiqueta}: quedan ${tiempoHablado(t.restante)}`} className="text-[30px] font-light tabular-nums tracking-[-0.02em] lg:text-[64px]">
            {formatearTiempo(t.restante)}
          </span>
          <span className="hidden text-[14px] text-secondary lg:block">{ESTADO[t.estado]}</span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5 lg:w-full lg:flex-none lg:gap-5">
        <div className="flex items-baseline justify-between gap-2 lg:order-first lg:self-stretch">
          <span className="truncate text-[17px] font-semibold">{t.etiqueta}</span>
          <span className="flex-none text-[13px] text-secondary lg:text-[14px]">de {formatearTiempo(t.total)}</span>
        </div>
        <div className="grid grid-cols-[44px_1fr_44px] gap-2 lg:grid-cols-[52px_1fr_52px] lg:gap-2.5">
          <button type="button" onClick={onReiniciar} aria-label="Reiniciar" className={secundario}>
            <IconoReiniciar size={18} />
          </button>
          <button
            type="button"
            onClick={onAlternar}
            className={`flex h-11 items-center justify-center gap-1.5 rounded-full text-[16px] font-semibold transition-transform duration-200 ease-apple active:scale-95 lg:h-[52px] lg:gap-2 lg:text-[18px] ${pausa ? 'bg-warning text-[#1d1d1f]' : 'bg-accent-strong text-white'}`}
          >
            {pausa ? <IconoPausa size={16} /> : <IconoPlay size={16} />}
            {TEXTO_BOTON[t.estado]}
          </button>
          <button type="button" onClick={onSumar} aria-label="Sumar un minuto" className={secundario}>
            +1
          </button>
        </div>
      </div>
    </section>
  )
}
