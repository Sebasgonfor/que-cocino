import type { ReactNode, SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement> & { size?: number }

const icono = (children: ReactNode, extra: SVGProps<SVGSVGElement> = {}) =>
  function Icono({ size = 18, ...props }: Props) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...extra} {...props}>
        {children}
      </svg>
    )
  }

export const IconoHuevo = icono(<path d="M12 3c-3.5 0-6.5 5.5-6.5 10a6.5 6.5 0 0 0 13 0C18.5 8.5 15.5 3 12 3z" />)
export const IconoArroz = icono(<><path d="M3 11h18a9 9 0 0 1-18 0z" /><path d="M8 11c0-2 1.5-3 4-3s4 1 4 3M9 20h6" /></>)
export const IconoTomate = icono(<><circle cx="12" cy="13" r="7.5" /><path d="M12 5.5V3M9 6l3 1.5L15 6" /></>)
export const IconoHoja = icono(<path d="M4 20c4-1 6-4 7-9M11 11c2-5 6-7 9-7-1 4-3 8-9 7z" />)
export const IconoReloj = icono(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)
export const IconoPorciones = icono(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></>)
export const IconoCheck = icono(<path d="M20 6L9 17l-5-5" />, { strokeWidth: 2.6 })
export const IconoCorazon = icono(<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z" />)
export const IconoCompartir = icono(<path d="M12 3v13M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />)
export const IconoCerrar = icono(<path d="M6 6l12 12M18 6L6 18" />, { strokeWidth: 2.4 })
export const IconoPlay = icono(<path d="M7 4.5v15l12-7.5z" />, { fill: 'currentColor' })
export const IconoTemporizador = icono(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4M9.5 2h5M19 6l1.5-1.5" /></>)
export const IconoBuscar = icono(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>, { strokeWidth: 2.2 })
export const IconoLibro = icono(<path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z" />, { fill: 'currentColor', stroke: 'none' })
export const IconoCanasta = icono(<path d="M3 9h18l-2 11H5zM8 9l4-6 4 6" />)
export const IconoLista = icono(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />)

export const IconoVoz = icono(<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />)
export const IconoChevronIzq = icono(<path d="M15 18l-6-6 6-6" />, { strokeWidth: 2.4 })
export const IconoChevronDer = icono(<path d="M9 18l6-6-6-6" />, { strokeWidth: 2.4 })
export const IconoPausa = icono(<path d="M7 4h3v16H7zM14 4h3v16h-3z" />, { fill: 'currentColor', stroke: 'none' })
export const IconoReiniciar = icono(<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />)
export const IconoCampana = icono(<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />)

export const IconoSol = icono(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>)
export const IconoLuna = icono(<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />)
export const IconoAuto = icono(<><circle cx="12" cy="12" r="9" /><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" /></>)

export function IconoQuitar({ size = 16, ...props }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      {/* Theme tokens: the old #C7C7CC with white X was 1.7:1 and vanished on dark chips. */}
      <circle cx="12" cy="12" r="10" fill="var(--secondary)" />
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="var(--surface)" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  )
}
