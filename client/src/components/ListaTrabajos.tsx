import { useCallback, useMemo, useState } from 'react'
import type { Trabajo } from '../types'
import { euros } from '../utils/formato'
import ModalConfirmacion from './ModalConfirmacion'

// Lo que recibe el componente desde fuera (props)
interface Props {
  trabajos: Trabajo[]
  onEliminar: (id: number) => void
  onEditar: (trabajo: Trabajo) => void
}

function ListaTrabajos({ trabajos, onEliminar, onEditar }: Props) {
  // Trabajo que se quiere borrar (null = modal cerrado)
  const [aEliminar, setAEliminar] = useState<Trabajo | null>(null)

  // useMemo: solo reordena cuando cambia la lista de trabajos
  const ordenados = useMemo(
    () => [...trabajos].sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [trabajos],
  )

  // useCallback: la misma función en cada pintado (el modal la usa en su useEffect)
  const cerrarModal = useCallback(() => setAEliminar(null), [])

  function confirmarEliminar() {
    if (aEliminar) onEliminar(aEliminar.id)
    setAEliminar(null)
  }

  // Si no hay trabajos, mostramos un aviso
  if (trabajos.length === 0) {
    return <p className="text-gray-500">Todavía no hay trabajos apuntados.</p>
  }

  return (
    <>
      <ul className="space-y-3">
        {ordenados.map((trabajo) => (
          <li key={trabajo.id} className="rounded-lg bg-white p-4 shadow">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-green-800">{trabajo.tipo}</span>
              <span className="text-sm text-gray-500">{trabajo.fecha}</span>
            </div>
            <p className="text-sm text-gray-600">
              {trabajo.parcela} · {trabajo.variedad}
            </p>
            <p className="mt-1">{trabajo.descripcion}</p>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex gap-3">
                <button
                  onClick={() => onEditar(trabajo)}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Editar
                </button>
                <button
                  onClick={() => setAEliminar(trabajo)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Eliminar
                </button>
              </div>
              <span className="font-semibold">{euros(trabajo.gasto)}</span>
            </div>
          </li>
        ))}
      </ul>

      <ModalConfirmacion
        abierto={aEliminar !== null}
        titulo="¿Eliminar este trabajo?"
        mensaje={
          aEliminar
            ? `Se borrará "${aEliminar.tipo}" del ${aEliminar.fecha} (${euros(aEliminar.gasto)}). Esta acción no se puede deshacer.`
            : ''
        }
        onConfirmar={confirmarEliminar}
        onCancelar={cerrarModal}
      />
    </>
  )
}

export default ListaTrabajos