import { Suspense } from 'react'
import { Esqueletos } from '@/components/Estados'
import { PantallaFavoritas } from '@/components/PantallaFavoritas'

export default function Favoritas() {
  return (
    <Suspense fallback={<Esqueletos />}>
      <PantallaFavoritas />
    </Suspense>
  )
}
