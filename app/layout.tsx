import type { Metadata, Viewport } from 'next'
import { BarraNavegacion } from '@/components/BarraNavegacion'
import { FechaHoy } from '@/components/FechaHoy'
import { SCRIPT_TEMA, SelectorTema } from '@/components/SelectorTema'
import './globals.css'

export const metadata: Metadata = {
  title: '¿Qué cocino?',
  description: 'Dime qué tienes en la nevera y te digo qué cocinar.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F5F7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // suppressHydrationWarning: the head script sets data-theme before React hydrates.
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-dvh">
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
      </body>
    </html>
  )
}
