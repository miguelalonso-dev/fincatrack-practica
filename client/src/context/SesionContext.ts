import { createContext } from 'react'

// Lo que el contexto de la sesión comparte con los componentes
export interface SesionContextValor {
  usuario: string | null   // quién ha entrado (null = nadie)
  comprobando: boolean     // true mientras se pregunta al servidor si hay sesión
  entrar: (usuario: string, clave: string) => Promise<void>
  salir: () => Promise<void>
}

export const SesionContext = createContext<SesionContextValor | null>(null)
