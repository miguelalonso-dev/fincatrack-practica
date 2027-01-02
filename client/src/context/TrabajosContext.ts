import { createContext } from 'react'
import type { Parcela, Trabajo } from '../types'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'

// Lo que el contexto comparte con los componentes
export interface TrabajosContextValor {
  trabajos: Trabajo[]
  parcelas: Parcela[]      // los bancales de la finca
  cargando: boolean        // true mientras llegan los trabajos del servidor
  error: string | null     // mensaje si algo ha fallado
  // Devuelven una promesa porque tienen que esperar la respuesta del servidor
  agregarTrabajo: (nuevo: NuevoTrabajo) => Promise<void>
  actualizarTrabajo: (trabajo: Trabajo) => Promise<void>
  eliminarTrabajo: (id: string) => Promise<void>
}

// Crea el contexto. Empieza en null: todavía no hay ningún Provider
export const TrabajosContext = createContext<TrabajosContextValor | null>(null)