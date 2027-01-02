// Formatea un número como euros: 1234.5 → "1.234,50 €"
export function euros(cantidad: number): string {
  return cantidad.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
}

// Convierte '2026-12' en 'dic 2026'
export function nombreMes(clave: string): string {
  const [anio, mes] = clave.split('-').map(Number)
  return new Date(anio, mes - 1).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })
}