import { useCallback, useState } from 'react'
import ListaTrabajos from './components/ListaTrabajos'
import FormularioTrabajo from './components/FormularioTrabajo'
import ResumenGastos from './components/ResumenGastos'
import type { NuevoTrabajo } from './components/FormularioTrabajo'
import { trabajosPrueba } from './api/datosPrueba'
import type { Trabajo } from './types'
import { useLocalStorage } from './hooks/useLocalStorage'

function App() {
  // Lista de trabajos guardada en el navegador (custom hook)
  const [trabajos, setTrabajos] = useLocalStorage<Trabajo[]>('fincatrack-trabajos', trabajosPrueba)
  // Trabajo que se está editando (null = ninguno, estamos creando)
  const [editando, setEditando] = useState<Trabajo | null>(null)

  // Recibe los datos del formulario y añade el trabajo a la lista
  const agregarTrabajo = useCallback(
    (nuevo: NuevoTrabajo) => {
      const trabajo = { ...nuevo, id: Date.now() }
      setTrabajos((anteriores) => [trabajo, ...anteriores])
    },
    [setTrabajos],
  )

  // Quita de la lista el trabajo con ese id
  const eliminarTrabajo = useCallback(
    (id: number) => {
      setTrabajos((anteriores) => anteriores.filter((t) => t.id !== id))
    },
    [setTrabajos],
  )

  // Sustituye el trabajo corregido en la lista y sale del modo edición
  const actualizarTrabajo = useCallback(
    (actualizado: Trabajo) => {
      setTrabajos((anteriores) =>
        anteriores.map((t) => (t.id === actualizado.id ? actualizado : t)),
      )
      setEditando(null)
    },
    [setTrabajos],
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

        <ResumenGastos trabajos={trabajos} />
        <FormularioTrabajo
          key={editando?.id ?? 'nuevo'}
          trabajoEditando={editando}
          onAgregar={agregarTrabajo}
          onActualizar={actualizarTrabajo}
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