import type { TipoTrabajo } from '../types'

// Cómo se ve cada tipo de trabajo: su icono, el color del borde y el de la etiqueta.
// Las clases van escritas enteras para que Tailwind las encuentre al compilar.
export const ESTILO_TIPO: Record<TipoTrabajo, { icono: string; borde: string; etiqueta: string }> = {
  Riego: { icono: '💧', borde: 'border-l-sky-500', etiqueta: 'bg-sky-100 text-sky-800' },
  Abonado: { icono: '🌱', borde: 'border-l-lime-500', etiqueta: 'bg-lime-100 text-lime-800' },
  Poda: { icono: '✂️', borde: 'border-l-orange-500', etiqueta: 'bg-orange-100 text-orange-800' },
  Tratamiento: { icono: '🧪', borde: 'border-l-purple-500', etiqueta: 'bg-purple-100 text-purple-800' },
  Recolección: { icono: '🥑', borde: 'border-l-green-600', etiqueta: 'bg-green-100 text-green-800' },
  Otro: { icono: '📝', borde: 'border-l-gray-400', etiqueta: 'bg-gray-100 text-gray-700' },
}

// La lista de tipos, en el mismo orden (para los filtros)
export const TIPOS = Object.keys(ESTILO_TIPO) as TipoTrabajo[]