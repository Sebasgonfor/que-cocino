import type { Temporizador } from '@/hooks/useTemporizadores'
import { formatearTiempo, tiempoHablado } from '@/lib/cocina/pasos'

// Running timers from other steps; the ring color flips to warning in the last minute.
export function PildorasTemporizador({ temporizadores, onIr }: { temporizadores: Temporizador[]; onIr: (paso: number) => void }) {
  if (!temporizadores.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {temporizadores.map(t => {
        const urgente = t.restante <= 60
        return (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onIr(t.paso)}
              aria-label={`Volver al paso ${t.paso + 1}, temporizador ${t.etiqueta}, quedan ${tiempoHablado(t.restante)}`}
              className={`flex h-11 items-center gap-2 rounded-full border py-0 pl-2 pr-3.5 text-[15px] font-semibold tabular-nums transition-transform duration-200 ease-apple active:scale-95 ${urgente ? 'border-warning/50 bg-warning/15 text-warning-text' : 'border-separator bg-surface text-text'}`}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="-rotate-90">
                <circle cx="12" cy="12" r="9.5" fill="none" stroke="var(--separator)" strokeWidth="3" />
                <circle cx="12" cy="12" r="9.5" fill="none" stroke={urgente ? 'var(--warning-text)' : 'var(--accent-strong)'} strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (t.total ? t.restante / t.total : 0)} />
              </svg>
              {t.etiqueta} {formatearTiempo(t.restante)}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
