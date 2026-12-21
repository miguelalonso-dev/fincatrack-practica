import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import FormularioTrabajo from '../components/FormularioTrabajo'
import type { Trabajo } from '../types'
import { useTrabajos } from '../hooks/useTrabajos'

function EditarTrabajoPage() {
  const { id } = useParams()
  const { trabajos, cargando, agregarTrabajo, actualizarTrabajo } = useTrabajos()
  const navigate = useNavigate()
  // Mensaje si el servidor no puede guardar los cambios
  const [error, setError] = useState<string | null>(null)

  // Buscamos el trabajo cuyo id (UUID) coincide con el de la URL
  const trabajo = trabajos.find((t) => t.id === id)

  // Guarda los cambios en el servidor y, cuando responde bien, vuelve al inicio
  const guardarCambios = useCallback(
    async (actualizado: Trabajo) => {
      try {
        await actualizarTrabajo(actualizado)
        navigate('/', { state: { mensaje: 'Cambios guardados' } })
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudieron guardar los cambios')
      }
    },
    [actualizarTrabajo, navigate],
  )

  const volver = useCallback(() => navigate('/'), [navigate])

  // Mientras llegan los trabajos del servidor
  if (cargando) {
    return <p className="text-gray-500">Cargando trabajo…</p>
  }

  // Si el id no existe (URL escrita a mano o trabajo ya borrado)
  if (!trabajo) {
    return (
      <div className="rounded-lg bg-white p-4 shadow">
        <p className="text-gray-700">Ese trabajo no existe.</p>
        <Link to="/" className="mt-2 inline-block text-green-700 underline">
          Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-100 p-3 font-semibold text-red-800">
          {error}
        </p>
      )}
      <FormularioTrabajo
        key={trabajo.id}
        trabajoEditando={trabajo}
        onAgregar={agregarTrabajo}
        onActualizar={guardarCambios}
        onCancelar={volver}
      />
    </>
  )
}

export default EditarTrabajoPage