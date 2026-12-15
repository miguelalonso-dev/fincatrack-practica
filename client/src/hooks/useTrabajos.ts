import { useContext } from 'react'
import { TrabajosContext } from '../context/TrabajosContext'

// Custom hook para leer el contexto de trabajos desde cualquier componente
export function useTrabajos() {
  const contexto = useContext(TrabajosContext)

  // Si se usa fuera del Provider, avisamos con un error claro
  if (!contexto) {
    throw new Error('useTrabajos tiene que usarse dentro de <TrabajosProvider>')
  }

  return contexto
}