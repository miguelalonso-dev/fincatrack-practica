
import type { Trabajo } from '../types'

// Trabajos de ejemplo para probar la app sin backend
export const trabajosPrueba: Trabajo[] = [
  {
    id: 1,
    fecha: '2026-12-01',
    parcela: 'Parcela 1',
    variedad: 'Hass',
    tipo: 'Abonado',
    descripcion: 'Abono para las hojas amarillas',
    gasto: 45,
  },
  {
    id: 2,
    fecha: '2026-12-05',
    parcela: 'Parcela 2',
    variedad: 'Bacon',
    tipo: 'Riego',
    descripcion: 'Riego con agua de la alberca',
    gasto: 0,
  },
  {
    id: 3,
    fecha: '2026-12-10',
    parcela: 'Parcela 1',
    variedad: 'Hass',
    tipo: 'Poda',
    descripcion: 'Poda de ramas secas desde la punta',
    gasto: 20,
  },
]