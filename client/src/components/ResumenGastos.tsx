import type { Trabajo, Variedad } from '../types'

interface Props {
  trabajos: Trabajo[]
}

// Formatea un número como euros: 1234.5 → "1.234,50 €"
function euros(cantidad: number) {
  return cantidad.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
}

function ResumenGastos({ trabajos }: Props) {
  // Suma de todos los gastos
  const total = trabajos.reduce((suma, t) => suma + t.gasto, 0)

  // Suma de los gastos de una variedad
  function totalVariedad(variedad: Variedad) {
    return trabajos
      .filter((t) => t.variedad === variedad)
      .reduce((suma, t) => suma + t.gasto, 0)
  }

  return (
    <section className="mb-6 grid grid-cols-3 gap-3 text-center">
      <div className="rounded-lg bg-green-700 p-4 text-white shadow">
        <p className="text-sm">Gasto total</p>
        <p className="text-2xl font-bold">{euros(total)}</p>
        <p className="text-xs">{trabajos.length} trabajos</p>
      </div>
      <div className="rounded-lg bg-white p-4 shadow">
        <p className="text-sm text-gray-600">Hass</p>
        <p className="text-2xl font-bold text-green-800">{euros(totalVariedad('Hass'))}</p>
      </div>
      <div className="rounded-lg bg-white p-4 shadow">
        <p className="text-sm text-gray-600">Bacon</p>
        <p className="text-2xl font-bold text-green-800">{euros(totalVariedad('Bacon'))}</p>
      </div>
    </section>
  )
}

export default ResumenGastos