import { useCallback, useState } from 'react'
import ListaTrabajos from './components/ListaTrabajos'
import FormularioTrabajo from './components/FormularioTrabajo'
import ResumenGastos from './components/ResumenGastos'
import type { Trabajo } from './types'
import { useTrabajos } from './hooks/useTrabajos'

function App() {
  // Datos y funciones compartidos (vienen del contexto)
  const { trabajos, agregarTrabajo, actualizarTrabajo, eliminarTrabajo } = useTrabajos()
  // Trabajo que se está editando (solo le importa a esta pantalla)
  const [editando, setEditando] = useState<Trabajo | null>(null)

  // Guarda la corrección y sale del modo edición
  const guardarCambios = useCallback(
    (actualizado: Trabajo) => {
      actualizarTrabajo(actualizado)
      setEditando(null)
    },
    [actualizarTrabajo],
  )

  // Pasa a modo edición y sube hasta el formulario
  const editarTrabajo = useCallback((trabajo: Trabajo) => {
    setEditando(trabajo)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Sale del modo edición sin guardar
  const cancelarEdicion = useCallback(() => setEditando(null), [])

  return (
    <main className="min-h-screen bg-green-50 p-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-bold text-green-800">FincaTrack 🥑</h1>
        <p className="mt-2 mb-6 text-gray-600">
          Registro de trabajos de la finca de aguacates
        </p>

        <ResumenGastos />
        <FormularioTrabajo
          key={editando?.id ?? 'nuevo'}
          trabajoEditando={editando}
          onAgregar={agregarTrabajo}
          onActualizar={guardarCambios}
          onCancelar={cancelarEdicion}
        />
        <ListaTrabajos
          trabajos={trabajos}
          onEliminar={eliminarTrabajo}
          onEditar={editarTrabajo}
        />
      </div>
    </main>
  )
}

export default App