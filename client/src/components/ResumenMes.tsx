import { useMemo, useState } from 'react'
import type { Trabajo, TipoTrabajo } from '../types'
import { ESTILO_TIPO, TIPOS } from '../utils/estiloTipo'
import { euros, nombreMes } from '../utils/formato'

interface Props {
  trabajos: Trabajo[]
}

// Resumen de un mes: cuántos trabajos hay de cada tipo, las horas y el gasto
function ResumenMes({ trabajos }: Props) {
  // '' = no se ha elegido ninguno: se enseña el más reciente
  const [elegido, setElegido] = useState('')

  // Los meses que tienen trabajos, del más nuevo al más viejo: ['2026-12', '2026-11']
  const meses = useMemo(
    () => [...new Set(trabajos.map((t) => t.fecha.slice(0, 7)))].sort().reverse(),
    [trabajos],
  )
  // Si con los filtros el mes elegido se queda sin trabajos, se vuelve al más reciente
  const mes = meses.includes(elegido) ? elegido : meses[0]

  const resumen = useMemo(() => {
    const porTipo: Partial<Record<TipoTrabajo, number>> = {}
    let total = 0
    let horas = 0
    let gasto = 0
    for (const t of trabajos) {
      if (t.fecha.slice(0, 7) !== mes) continue
      porTipo[t.tipo] = (porTipo[t.tipo] ?? 0) + 1
      total += 1
      horas += t.horas ?? 0
      gasto += t.gasto
    }
    return { porTipo, total, horas, gasto }
  }, [trabajos, mes])

  if (!mes) return null

  return (
    <section className="mb-6 rounded-lg bg-white p-4 shadow">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-green-800">Resumen del mes</h2>
        <select
          aria-label="Mes"
          value={mes}
          onChange={(e) => setElegido(e.target.value)}
          className="rounded border border-gray-300 p-2 text-sm"
        >
          {meses.map((m) => (
            <option key={m} value={m}>
              {nombreMes(m)}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-3 text-sm text-gray-600">
        {resumen.total} {resumen.total === 1 ? 'trabajo' : 'trabajos'} · {resumen.horas.toLocaleString('es-ES')} h ·{' '}
        <span className="font-semibold text-gray-900">{euros(resumen.gasto)}</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {TIPOS.filter((tipo) => resumen.porTipo[tipo]).map((tipo) => (
          <li key={tipo} className={`rounded-full px-3 py-1 text-sm ${ESTILO_TIPO[tipo].etiqueta}`}>
            <span aria-hidden="true">{ESTILO_TIPO[tipo].icono}</span> {tipo}:{' '}
            <span className="font-semibold">{resumen.porTipo[tipo]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ResumenMes
