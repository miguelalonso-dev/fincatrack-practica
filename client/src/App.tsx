import { useEffect, useState } from 'react'
import ListaTrabajos from './components/ListaTrabajos'
import FormularioTrabajo from './components/FormularioTrabajo'
import ResumenGastos from './components/ResumenGastos'
import type { NuevoTrabajo } from './components/FormularioTrabajo'
import { trabajosPrueba } from './api/datosPrueba'
import type { Trabajo } from './types'

const CLAVE = 'fincatrack-trabajos'

// Lee los trabajos guardados en el navegador; si no hay, usa los de prueba
function cargarTrabajos(): Trabajo[] {
  const guardados = localStorage.getItem(CLAVE)
  return guardados ? JSON.parse(guardados) : trabajosPrueba
}

function App() {
  const [trabajos, setTrabajos] = useState<Trabajo[]>(cargarTrabajos)
  // Trabajo que se está editando (null = ninguno, estamos creando)
  const [editando, setEditando] = useState<Trabajo | null>(null)

  // Cada vez que cambia la lista, la guardamos en el navegador
  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(trabajos))
  }, [trabajos])

  // Recibe los datos del formulario y añade el trabajo a la lista
  function agregarTrabajo(nuevo: NuevoTrabajo) {
    const trabajo = { ...nuevo, id: Date.now() }
    setTrabajos([trabajo, ...trabajos])
  }

  // Quita de la lista el trabajo con ese id
  function eliminarTrabajo(id: number) {
    setTrabajos(trabajos.filter((t) => t.id !== id))
  }

  // Sustituye el trabajo corregido en la lista y sale del modo edición
  function actualizarTrabajo(actualizado: Trabajo) {
    setTrabajos(trabajos.map((t) => (t.id === actualizado.id ? actualizado : t)))
    setEditando(null)
  }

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
          onCancelar={() => setEditando(null)}
        />
        <ListaTrabajos
          trabajos={trabajos}
          onEliminar={eliminarTrabajo}
          onEditar={(trabajo) => {
            setEditando(trabajo)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </div>
    </main>
  )
}

export default App