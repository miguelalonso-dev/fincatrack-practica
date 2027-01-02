import { useCallback, useMemo, useState } from 'react'
import type { Trabajo } from '../types'
import { euros } from '../utils/formato'
import ModalConfirmacion from './ModalConfirmacion'
import TarjetaTrabajo from './TarjetaTrabajo'

// Lo que recibe el componente desde fuera (props)
interface Props {
  trabajos: Trabajo[]
  puedeEditar: boolean
  onEliminar: (id: string) => void
  onEditar: (trabajo: Trabajo) => void
}

function ListaTrabajos({ trabajos, puedeEditar, onEliminar, onEditar }: Props) {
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
      <ul className="grid gap-3 lg:grid-cols-2">
        {ordenados.map((trabajo) => (
          <TarjetaTrabajo
            key={trabajo.id}
            trabajo={trabajo}
            puedeEditar={puedeEditar}
            onEditar={onEditar}
            onEliminar={setAEliminar}
          />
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