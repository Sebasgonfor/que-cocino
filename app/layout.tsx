import type { Metadata, Viewport } from 'next'
import { SCRIPT_TEMA } from '@/components/SelectorTema'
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
        {children}
      </body>
    </html>
  )
}
