import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'
import FormularioTrabajo from '../components/FormularioTrabajo'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'
import { useTrabajos } from '../hooks/useTrabajos'

function NuevoTrabajoPage() {
  const { agregarTrabajo, actualizarTrabajo } = useTrabajos()
  const navigate = useNavigate()
  // Mensaje si el servidor no puede guardarlo
  const [error, setError] = useState<string | null>(null)

  // Lo guarda en el servidor y, cuando responde bien, vuelve al inicio
  const guardar = useCallback(
    async (trabajo: NuevoTrabajo) => {
      try {
        await agregarTrabajo(trabajo)
        navigate('/', { state: { mensaje: 'Trabajo guardado' } })
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo guardar el trabajo')
      }
    },
    [agregarTrabajo, navigate],
  )

  // Vuelve al inicio sin guardar
  const volver = useCallback(() => navigate('/'), [navigate])

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-100 p-3 font-semibold text-red-800">
          {error}
        </p>
      )}
      <FormularioTrabajo
        trabajoEditando={null}
        onAgregar={guardar}
        onActualizar={actualizarTrabajo}
        onCancelar={volver}
      />
    </>
  )
}

export default NuevoTrabajoPage