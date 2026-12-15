// Formatea un número como euros: 1234.5 → "1.234,50 €"
export function euros(cantidad: number): string {
  return cantidad.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
}