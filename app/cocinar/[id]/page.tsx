import { Suspense } from 'react'
import { ModoCocina } from '@/components/ModoCocina'
import { EsqueletoCocina } from '@/components/cocina/EstadosCocina'

// Awaiting params is request-time data, so it sits behind Suspense (cacheComponents).
async function Receta({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ModoCocina id={id} />
}

export default function PaginaCocinar({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Suspense fallback={<EsqueletoCocina />}>
        <Receta params={params} />
      </Suspense>
    </main>
  )
}
