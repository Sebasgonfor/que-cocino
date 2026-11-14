import { norm } from '@/lib/recetas/normalizar'
import { IconoArroz, IconoHoja, IconoHuevo, IconoTomate } from './iconos'

const ICONOS = [
  { prefijo: 'huevo', Icono: IconoHuevo, color: '#FF9500' },
  { prefijo: 'arroz', Icono: IconoArroz, color: '#8E8E93' },
  { prefijo: 'tomate', Icono: IconoTomate, color: '#FF3B30' },
]

export function IconoIngrediente({ nombre, size = 17 }: { nombre: string; size?: number }) {
  const n = norm(nombre)
  const { Icono, color } = ICONOS.find(i => n.startsWith(i.prefijo)) ?? { Icono: IconoHoja, color: '#34C759' }
  return <Icono size={size} style={{ color }} />
}
