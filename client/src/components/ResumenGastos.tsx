import { useMemo } from 'react'
import type { Trabajo, Variedad } from '../types'
import { euros } from '../utils/formato'

// Recibe los trabajos por props: así el resumen cambia con los filtros
interface Props {
  trabajos: Trabajo[]
}

// Las variedades de la finca, en el orden en que salen las cajas (v2: naranjos y limonero)
const VARIEDADES: Variedad[] = ['Hass', 'Bacon', 'Naranjo', 'Limonero']

function ResumenGastos({ trabajos }: Props) {
  // useMemo: solo recalcula los totales cuando cambia la lista de trabajos
  const totales = useMemo(() => {
    let total = 0
    const porVariedad: Record<Variedad, number> = { Hass: 0, Bacon: 0, Naranjo: 0, Limonero: 0 }
    for (const t of trabajos) {
      total += t.gasto
      porVariedad[t.variedad] += t.gasto
    }
    return { total, porVariedad }
  }, [trabajos])

  return (
    // Móvil: el total arriba y 2 cajas por fila. Pantallas medianas o más: el total arriba y las 4 en fila
    <section className="mb-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
      <div className="col-span-2 rounded-lg bg-green-700 p-4 text-white shadow sm:col-span-4">
        <p className="text-sm">Gasto total</p>
        <p className="text-xl font-bold sm:text-2xl">{euros(totales.total)}</p>
        <p className="text-xs">
          {trabajos.length} {trabajos.length === 1 ? 'trabajo' : 'trabajos'}
        </p>
      </div>
      {VARIEDADES.map((variedad) => (
        <div key={variedad} className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-gray-600">{variedad}</p>
          <p className="text-xl font-bold text-green-800 sm:text-2xl">{euros(totales.porVariedad[variedad])}</p>
        </div>
      ))}
    </section>
  )
}

export default ResumenGastos