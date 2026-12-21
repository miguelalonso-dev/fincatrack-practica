import { useMemo } from 'react'
import type { Trabajo } from '../types'
import { euros } from '../utils/formato'

// Ahora recibe los trabajos por props: así el resumen cambia con los filtros
interface Props {
  trabajos: Trabajo[]
}

function ResumenGastos({ trabajos }: Props) {
  // useMemo: solo recalcula los totales cuando cambia la lista de trabajos
  const totales = useMemo(() => {
    let total = 0
    let hass = 0
    let bacon = 0
    for (const t of trabajos) {
      total += t.gasto
      if (t.variedad === 'Hass') hass += t.gasto
      if (t.variedad === 'Bacon') bacon += t.gasto
    }
    return { total, hass, bacon }
  }, [trabajos])

  return (
    // Móvil: 2 columnas (el total arriba, a todo el ancho). Pantallas medianas o más: 3 en fila
    <section className="mb-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-3">
      <div className="col-span-2 rounded-lg bg-green-700 p-4 text-white shadow sm:col-span-1">
        <p className="text-sm">Gasto total</p>
        <p className="text-xl font-bold sm:text-2xl">{euros(totales.total)}</p>
        <p className="text-xs">
          {trabajos.length} {trabajos.length === 1 ? 'trabajo' : 'trabajos'}
        </p>
      </div>
      <div className="rounded-lg bg-white p-4 shadow">
        <p className="text-sm text-gray-600">Hass</p>
        <p className="text-xl font-bold text-green-800 sm:text-2xl">{euros(totales.hass)}</p>
      </div>
      <div className="rounded-lg bg-white p-4 shadow">
        <p className="text-sm text-gray-600">Bacon</p>
        <p className="text-xl font-bold text-green-800 sm:text-2xl">{euros(totales.bacon)}</p>
      </div>
    </section>
  )
}

export default ResumenGastos