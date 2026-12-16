import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import ResumenGastos from '../components/ResumenGastos'
import ListaTrabajos from '../components/ListaTrabajos'
import type { Trabajo } from '../types'
import { useTrabajos } from '../hooks/useTrabajos'

function InicioPage() {
  const { trabajos, eliminarTrabajo } = useTrabajos()
  const navigate = useNavigate()
  const location = useLocation()

  // Mensaje que manda la página anterior al guardar (por ejemplo "Trabajo guardado")
  const [mensaje, setMensaje] = useState<string | null>(
    (location.state as { mensaje?: string } | null)?.mensaje ?? null,
  )

  // El mensaje se quita solo a los 3 segundos
  useEffect(() => {
    if (!mensaje) return
    // Lo borramos del historial para que no vuelva a salir si recargo la página
    navigate('/', { replace: true, state: null })
    const temporizador = setTimeout(() => setMensaje(null), 3000)
    return () => clearTimeout(temporizador)
  }, [mensaje, navigate])

  // Para editar, vamos a la página de edición con el id en la URL
  const editarTrabajo = useCallback(
    (trabajo: Trabajo) => navigate(`/editar/${trabajo.id}`),
    [navigate],
  )

  return (
    <>
      {mensaje && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-300 bg-green-100 p-3 font-semibold text-green-800"
        >
          ✓ {mensaje}
        </p>
      )}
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