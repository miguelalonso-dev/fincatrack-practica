import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import FormularioTrabajo from '../components/FormularioTrabajo'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'
import { useTrabajos } from '../hooks/useTrabajos'

function NuevoTrabajoPage() {
  const { agregarTrabajo, actualizarTrabajo } = useTrabajos()
  const navigate = useNavigate()

  // Guarda el trabajo y vuelve al inicio para verlo en la lista
  const guardar = useCallback(
    (trabajo: NuevoTrabajo) => {
      agregarTrabajo(trabajo)
      navigate('/', { state: { mensaje: 'Trabajo guardado' } })
    },
    [agregarTrabajo, navigate],
  )

  // Vuelve al inicio sin guardar
  const volver = useCallback(() => navigate('/'), [navigate])

  return (
    <FormularioTrabajo
      trabajoEditando={null}
      onAgregar={guardar}
      onActualizar={actualizarTrabajo}
      onCancelar={volver}
    />
  )
}

export default NuevoTrabajoPage