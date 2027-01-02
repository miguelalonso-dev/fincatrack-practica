import { useContext } from 'react'
import { SesionContext } from '../context/SesionContext'

// Custom hook para saber quién ha entrado desde cualquier componente
export function useSesion() {
  const contexto = useContext(SesionContext)
  if (!contexto) {
    throw new Error('useSesion tiene que usarse dentro de <SesionProvider>')
  }
  return contexto
}
