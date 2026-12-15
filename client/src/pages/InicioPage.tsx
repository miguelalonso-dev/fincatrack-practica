import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import ResumenGastos from '../components/ResumenGastos'
import ListaTrabajos from '../components/ListaTrabajos'
import type { Trabajo } from '../types'
import { useTrabajos } from '../hooks/useTrabajos'

function InicioPage() {
  const { trabajos, eliminarTrabajo } = useTrabajos()
  const navigate = useNavigate()

  // Para editar, vamos a la página de edición con el id en la URL
  const editarTrabajo = useCallback(
    (trabajo: Trabajo) => navigate(`/editar/${trabajo.id}`),
    [navigate],
  )

  return (
    <>
      <ResumenGastos />
      <ListaTrabajos
        trabajos={trabajos}
        onEliminar={eliminarTrabajo}
        onEditar={editarTrabajo}
      />
    </>
  )
}

export default InicioPage