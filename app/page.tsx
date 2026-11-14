import { Suspense } from 'react'
import { Esqueletos } from '@/components/Estados'
import { PantallaRecetas } from '@/components/PantallaRecetas'

export default function Home() {
  return (
    <Suspense fallback={<Esqueletos />}>
      <PantallaRecetas />
    </Suspense>
  )
}
