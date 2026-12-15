// Variedades de aguacate de la finca (v1: solo aguacates)
export type Variedad = 'Hass' | 'Bacon'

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
  id: number
  fecha: string        // formato AAAA-MM-DD, por ejemplo '2026-12-15'
  parcela: string
  variedad: Variedad
  tipo: TipoTrabajo
  descripcion: string
  gasto: number        // en euros
}