import { useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { TrabajosContext } from './TrabajosContext'
import type { TrabajosContextValor } from './TrabajosContext'
import type { Trabajo } from '../types'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { trabajosPrueba } from '../api/datosPrueba'

interface Props {
  children: ReactNode
}

// Provider: guarda los trabajos y los comparte con todos los componentes que envuelve
function TrabajosProvider({ children }: Props) {
  const [trabajos, setTrabajos] = useLocalStorage<Trabajo[]>('fincatrack-trabajos', trabajosPrueba)

  const agregarTrabajo = useCallback(
    (nuevo: NuevoTrabajo) => {
      const trabajo = { ...nuevo, id: Date.now() }
      setTrabajos((anteriores) => [trabajo, ...anteriores])
    },
    [setTrabajos],
  )

  const actualizarTrabajo = useCallback(
    (actualizado: Trabajo) => {
      setTrabajos((anteriores) =>
        anteriores.map((t) => (t.id === actualizado.id ? actualizado : t)),
      )
    },
    [setTrabajos],
  )

  const eliminarTrabajo = useCallback(
    (id: number) => {
      setTrabajos((anteriores) => anteriores.filter((t) => t.id !== id))
    },
    [setTrabajos],
  )

  // useMemo: el objeto solo cambia cuando cambia algo de dentro
  const valor = useMemo<TrabajosContextValor>(
    () => ({ trabajos, agregarTrabajo, actualizarTrabajo, eliminarTrabajo }),
    [trabajos, agregarTrabajo, actualizarTrabajo, eliminarTrabajo],
  )

  return <TrabajosContext value={valor}>{children}</TrabajosContext>
}

export default TrabajosProvider