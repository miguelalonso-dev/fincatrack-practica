// Variedades de la finca: aguacates Hass y Bacon, naranjos y limonero (v2)
export type Variedad = 'Hass' | 'Bacon' | 'Naranjo' | 'Limonero'

// Tipos de trabajo que se hacen en la finca
export type TipoTrabajo =
  | 'Riego'
  | 'Abonado'
  | 'Poda'
  | 'Tratamiento'
  | 'Recolección'
  | 'Otro'

// Un trabajo apuntado en la finca (como en la libreta)
export interface Trabajo {
  id: string           // UUID que genera la base de datos
  fecha: string        // formato AAAA-MM-DD, por ejemplo '2026-12-15'
  parcela: string
  variedad: Variedad
  tipo: TipoTrabajo
  descripcion: string
  gasto: number        // en euros
  horas?: number       // horas trabajadas (opcional)
  precioHora?: number  // euros por hora (opcional)
}

// Una parcela (bancal) de la finca
export interface Parcela {
  id: string
  nombre: string
  trabajos: number     // cuántos trabajos tiene apuntados
}

// Precio por hora de cada tipo de trabajo (los que no tienen precio, no aparecen)
export type Tarifas = Partial<Record<TipoTrabajo, number>>

// Lo que se puede elegir en los filtros: una opción concreta o todas
export type FiltroVariedad = Variedad | 'Todas'
export type FiltroTipo = TipoTrabajo | 'Todos'