import type { Tarifas } from '../types'
import { useLocalStorage } from './useLocalStorage'

// Las tarifas de la empresa: el precio por hora de cada tipo de trabajo.
// Se guardan en el navegador, igual que los trabajos, pero con otra clave.
export function useTarifas() {
  return useLocalStorage<Tarifas>('fincatrack-tarifas', {})
}