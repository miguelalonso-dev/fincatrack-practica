import { createContext } from 'react'
import type { Trabajo } from '../types'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'

// Lo que el contexto comparte con los componentes
export interface TrabajosContextValor {
  trabajos: Trabajo[]
  agregarTrabajo: (nuevo: NuevoTrabajo) => void
  actualizarTrabajo: (trabajo: Trabajo) => void
  eliminarTrabajo: (id: number) => void
}

// Crea el contexto. Empieza en null: todavía no hay ningún Provider
export const TrabajosContext = createContext<TrabajosContextValor | null>(null)