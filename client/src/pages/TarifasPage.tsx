import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { Tarifas, TipoTrabajo } from '../types'
import { useTarifas } from '../hooks/useTarifas'

// Los tipos de trabajo que pueden tener tarifa
const TIPOS: TipoTrabajo[] = ['Riego', 'Abonado', 'Poda', 'Tratamiento', 'Recolección', 'Otro']

function TarifasPage() {
  const [tarifas, setTarifas] = useTarifas()
  const navigate = useNavigate()

  // Lo que hay escrito en cada casilla (texto); empieza con las tarifas guardadas
  const [precios, setPrecios] = useState<Record<string, string>>(() => {
    const iniciales: Record<string, string> = {}
    for (const tipo of TIPOS) iniciales[tipo] = tarifas[tipo]?.toString() ?? ''
    return iniciales
  })

  // Cambia solo la casilla de ese tipo y deja las demás como estaban
  function cambiarPrecio(tipo: TipoTrabajo, valor: string) {
    setPrecios((anteriores) => ({ ...anteriores, [tipo]: valor }))
  }

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const nuevas: Tarifas = {}
    for (const tipo of TIPOS) {
      // Solo se guardan las casillas rellenas con un precio de 0 o más
      if (precios[tipo] !== '' && Number(precios[tipo]) >= 0) nuevas[tipo] = Number(precios[tipo])
    }
    setTarifas(nuevas)
    navigate('/', { state: { mensaje: 'Tarifas guardadas' } })
  }

  return (
    <form onSubmit={guardar} className="rounded-lg bg-white p-4 shadow">
      <h2 className="text-lg font-semibold text-green-800">Tarifas por hora</h2>
      <p className="mb-4 text-sm text-gray-600">
        Lo que paga la empresa por hora en cada tipo de trabajo. Deja vacío el que no tenga precio.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {TIPOS.map((tipo) => (
          <label key={tipo}>
            {tipo} (€/h)
            <input
              type="number"
              min="0"
              step="0.01"
              value={precios[tipo]}
              onChange={(e) => cambiarPrecio(tipo, e.target.value)}
              className="w-full rounded border border-gray-300 p-2"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        className="mt-4 rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800"
      >
        Guardar tarifas
      </button>
    </form>
  )
}

export default TarifasPage