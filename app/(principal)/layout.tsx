import { BarraNavegacion } from '@/components/BarraNavegacion'
import { FechaHoy } from '@/components/FechaHoy'
import { SelectorTema } from '@/components/SelectorTema'

// Chrome (header, footer, bottom nav) lives here so /cocinar/[id] can be full screen.
export default function PrincipalLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5 px-4 pb-32 pt-10 sm:gap-7 sm:px-6">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5 sm:gap-1.5">
            <FechaHoy />
            <h1 className="text-[34px] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[56px] sm:leading-[1.02] sm:tracking-[-0.03em]">
              ¿Qué cocino?
            </h1>
          </div>
          <SelectorTema />
        </header>
        <main className="flex flex-col gap-5 sm:gap-7">{children}</main>
        <footer className="pt-6 text-[13px] text-secondary">
          Fotos con licencia libre.{' '}
          <a href="/fotos/CREDITOS.md" className="text-link underline underline-offset-2">
            Ver créditos y licencias
          </a>
        </footer>
      </div>
      <BarraNavegacion activa="recetas" />
    </>
  )
}
