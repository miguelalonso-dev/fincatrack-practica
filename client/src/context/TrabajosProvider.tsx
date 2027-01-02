import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { TrabajosContext } from './TrabajosContext'
import type { TrabajosContextValor } from './TrabajosContext'
import type { Parcela, Trabajo } from '../types'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'
import { borrarTrabajo, crearTrabajo, editarTrabajo, obtenerParcelas, obtenerTrabajos } from '../api/trabajosApi'

interface Props {
  children: ReactNode
}

// Provider: pide los trabajos al servidor y los comparte con todos los componentes
function TrabajosProvider({ children }: Props) {
  const [trabajos, setTrabajos] = useState<Trabajo[]>([])
  const [parcelas, setParcelas] = useState<Parcela[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Pide las parcelas al abrir la app y cada vez que cambia la lista de trabajos.
  // Si falla, se queda con las que había: el resto de la app funciona igual
  useEffect(() => {
    if (!cargando) obtenerParcelas().then(setParcelas, () => {})
  }, [cargando, trabajos])

  // Al abrir la app, pide los trabajos al servidor (una sola vez)
  useEffect(() => {
    let cancelado = false // por si el componente se quita antes de que llegue la respuesta
    obtenerTrabajos()
      .then((lista) => {
        if (!cancelado) setTrabajos(lista)
      })
      .catch((e: Error) => {
        if (!cancelado) setError(`No se pudieron cargar los trabajos: ${e.message}`)
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => {
      cancelado = true
    }
  }, [])

  // Crea el trabajo en el servidor y lo añade a la lista con el id que le ha dado
  const agregarTrabajo = useCallback(async (nuevo: NuevoTrabajo) => {
    const creado = await crearTrabajo(nuevo)
    setTrabajos((anteriores) => [creado, ...anteriores])
  }, [])

  // Guarda los cambios en el servidor y sustituye el trabajo en la lista
  const actualizarTrabajo = useCallback(async (actualizado: Trabajo) => {
    const guardado = await editarTrabajo(actualizado)
    setTrabajos((anteriores) => anteriores.map((t) => (t.id === guardado.id ? guardado : t)))
  }, [])

  // Lo borra en el servidor y, si va bien, lo quita de la lista
  const eliminarTrabajo = useCallback(async (id: string) => {
    try {
      setError(null) // quita el aviso de un intento anterior
      await borrarTrabajo(id)
      setTrabajos((anteriores) => anteriores.filter((t) => t.id !== id))
    } catch (e) {
      setError(`No se pudo borrar el trabajo: ${e instanceof Error ? e.message : ''}`)
    }
  }, [])

  // useMemo: el objeto solo cambia cuando cambia algo de dentro
  const valor = useMemo<TrabajosContextValor>(
    () => ({ trabajos, parcelas, cargando, error, agregarTrabajo, actualizarTrabajo, eliminarTrabajo }),
    [trabajos, parcelas, cargando, error, agregarTrabajo, actualizarTrabajo, eliminarTrabajo],
  )

  return <TrabajosContext value={valor}>{children}</TrabajosContext>
}

export default TrabajosProvider