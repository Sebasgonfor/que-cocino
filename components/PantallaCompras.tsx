'use client'

import Link from 'next/link'
import { useCallback, useState } from 'react'
import { useCompras } from '@/hooks/useCompras'
import { useHidratado } from '@/lib/almacen/almacen'
import type { ItemCompra } from '@/lib/almacen/compras'
import { Aviso } from './Aviso'
import { botonPrimario, EstadoVacio } from './Estados'
import { IconoCerrar, IconoCheck, IconoLista } from './iconos'

function Fila({ item, onAlternar, onQuitar }: { item: ItemCompra; onAlternar: () => void; onQuitar: () => void }) {
  return (
    <li className="anim-fade flex items-center border-b border-separator last:border-b-0">
      <label className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pl-4">
        <input type="checkbox" checked={item.comprado} onChange={onAlternar} className="peer sr-only" />
        <span
          aria-hidden="true"
          className="grid size-[26px] flex-none place-items-center rounded-full border-2 border-secondary text-transparent transition-colors duration-200 ease-apple peer-checked:border-accent-strong peer-checked:bg-accent-strong peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent"
        >
          <IconoCheck size={14} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={`break-words text-[17px] transition-colors duration-200 ${item.comprado ? 'text-secondary line-through' : ''}`}>{item.nombre}</span>
          {item.cantidad && <span className="break-words text-[14px] text-secondary">{item.cantidad}</span>}
        </span>
      </label>
      <button type="button" aria-label={`Quitar ${item.nombre}`} onClick={onQuitar} className="grid size-11 flex-none place-items-center text-secondary transition-colors duration-200 hover:text-text">
        <IconoCerrar size={16} />
      </button>
    </li>
  )
}

const acciones = 'flex h-11 items-center rounded-full px-4 text-[15px] font-semibold transition-transform duration-200 ease-apple active:scale-95'

export function PantallaCompras() {
  const hidratado = useHidratado()
  const { items, pendientes, alternar, quitar, limpiarComprados, pasarCompradosADespensa } = useCompras()
  const [aviso, setAviso] = useState<string | null>(null)
  const ocultarAviso = useCallback(() => setAviso(null), [])

  const porHacer = items.filter(i => !i.comprado)
  const comprados = items.filter(i => i.comprado)

  function pasar() {
    pasarCompradosADespensa()
    setAviso(`Pasamos ${comprados.length} a tu despensa`)
  }

  if (!hidratado) return <div role="status" aria-busy="true" aria-label="Cargando lista" className="h-48 animate-pulse rounded-card bg-fill" />

  return (
    <>
      <Aviso mensaje={aviso} onOcultar={ocultarAviso} />
      <div className="flex flex-col gap-1">
        <h2 className="text-[22px] font-bold tracking-[-0.01em] sm:text-[26px] sm:tracking-[-0.02em]">Lista de compras</h2>
        <p aria-live="polite" className="text-secondary">
          {items.length === 0 ? 'Aquí aparece lo que te falta para cocinar.' : `${pendientes} ${pendientes === 1 ? 'pendiente' : 'pendientes'}`}
        </p>
      </div>
      {items.length === 0 ? (
        <EstadoVacio icono={<IconoLista size={26} />} titulo="Tu lista de compras está vacía" texto="Abre una receta y toca «Agregar lo que falta» para llenarla con lo que necesitas comprar.">
          <Link href="/" className={botonPrimario}>
            Ver recetas
          </Link>
        </EstadoVacio>
      ) : (
        <div className="flex flex-col gap-5">
          {porHacer.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="ml-4 text-[13px] uppercase tracking-[0.04em] text-secondary">Pendientes</h3>
              <ul aria-label="Pendientes" className="overflow-hidden rounded-[14px] bg-surface">
                {porHacer.map(i => (
                  <Fila key={i.nombre} item={i} onAlternar={() => alternar(i.nombre)} onQuitar={() => quitar(i.nombre)} />
                ))}
              </ul>
            </section>
          )}
          {comprados.length > 0 && (
            <section className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="ml-4 text-[13px] uppercase tracking-[0.04em] text-secondary">Comprados</h3>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={pasar} className={`${acciones} bg-accent-strong text-white`}>
                    Pasar comprados a la despensa
                  </button>
                  <button type="button" onClick={limpiarComprados} className={`${acciones} bg-fill`}>
                    Limpiar comprados
                  </button>
                </div>
              </div>
              <ul aria-label="Comprados" className="overflow-hidden rounded-[14px] bg-surface">
                {comprados.map(i => (
                  <Fila key={i.nombre} item={i} onAlternar={() => alternar(i.nombre)} onQuitar={() => quitar(i.nombre)} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  )
}
