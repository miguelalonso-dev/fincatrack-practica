import { sql } from '../lib/db.js'

// Service de parcelas: los bancales de la finca

// Todas las parcelas, con el número de trabajos de cada una (0 si no tiene: por eso es LEFT JOIN)
export async function obtenerParcelas() {
  return sql.query(
    `SELECT p.id, p.nombre, COUNT(t.id)::int AS trabajos
     FROM parcelas p
     LEFT JOIN trabajos t ON t.parcela_id = p.id
     GROUP BY p.id, p.nombre
     ORDER BY p.nombre`,
  )
}

// Devuelve el id de la parcela con ese nombre. Si todavía no existe, la crea.
// "parcela 1" y "Parcela 1" son la misma: se comparan en minúsculas.
export async function buscarOCrearParcela(nombre: string): Promise<string> {
  const filas = await sql.query(
    `INSERT INTO parcelas (nombre) VALUES ($1)
     ON CONFLICT (LOWER(nombre)) DO UPDATE SET nombre = parcelas.nombre
     RETURNING id`,
    [nombre],
  )
  return filas[0].id
}
