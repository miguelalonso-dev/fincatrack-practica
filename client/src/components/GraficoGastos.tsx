import { useMemo } from 'react'
import type { Trabajo } from '../types'
import { euros } from '../utils/formato'

interface Props {
  trabajos: Trabajo[]
}

// Convierte '2026-12' en 'dic 2026'
function nombreMes(clave: string): string {
  const [anio, mes] = clave.split('-').map(Number)
  return new Date(anio, mes - 1).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })
}

// Gráfico de barras del gasto de cada mes, hecho solo con Tailwind
function GraficoGastos({ trabajos }: Props) {
  // Suma el gasto de cada mes: { '2026-11': 120, '2026-12': 255 }, ordenado por fecha
  const meses = useMemo(() => {
    const porMes: Record<string, number> = {}
    for (const t of trabajos) {
      const clave = t.fecha.slice(0, 7) // '2026-12-15' → '2026-12'
      porMes[clave] = (porMes[clave] ?? 0) + t.gasto
    }
    return Object.entries(porMes).sort(([a], [b]) => a.localeCompare(b))
  }, [trabajos])

  // Sin trabajos no hay nada que dibujar
  if (meses.length === 0) return null

  // El mes que más gastó ocupa la barra entera; los demás, su parte proporcional
  const maximo = Math.max(...meses.map(([, total]) => total))

  return (
    <section className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-green-800">Gasto por mes</h2>
      <ul className="space-y-2">
        {meses.map(([clave, total]) => (
          <li key={clave} className="flex items-center gap-3 text-sm">
            <span className="w-20 shrink-0 text-gray-600">{nombreMes(clave)}</span>
            <div className="h-4 flex-1 rounded bg-green-50" aria-hidden="true">
              <div
                className="h-4 rounded bg-green-600 transition-all duration-500"
                style={{ width: `${maximo > 0 ? (total / maximo) * 100 : 0}%` }}
              />
            </div>
            <span className="w-20 shrink-0 text-right font-semibold">{euros(total)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default GraficoGastos