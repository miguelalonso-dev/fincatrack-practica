import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import FormularioTrabajo from '../components/FormularioTrabajo'
import type { Trabajo } from '../types'
import { useTrabajos } from '../hooks/useTrabajos'

function EditarTrabajoPage() {
  const { id } = useParams()
  const { trabajos, agregarTrabajo, actualizarTrabajo } = useTrabajos()
  const navigate = useNavigate()

  // Buscamos el trabajo cuyo id coincide con el de la URL
  const trabajo = trabajos.find((t) => String(t.id) === id)

  const guardarCambios = useCallback(
    (actualizado: Trabajo) => {
      actualizarTrabajo(actualizado)
      navigate('/', { state: { mensaje: 'Cambios guardados' } })
    },
    [actualizarTrabajo, navigate],
  )

  const volver = useCallback(() => navigate('/'), [navigate])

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
    <FormularioTrabajo
      key={trabajo.id}
      trabajoEditando={trabajo}
      onAgregar={agregarTrabajo}
      onActualizar={guardarCambios}
      onCancelar={volver}
    />
  )
}

export default EditarTrabajoPage