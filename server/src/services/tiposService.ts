import { sql } from '../lib/db.js'

// Service: la única capa que habla con la base de datos.
// No sabe nada de Express (ni req ni res): solo hace la consulta y devuelve los datos.

// Devuelve todos los tipos de trabajo con su tarifa, ordenados por nombre
export async function obtenerTipos() {
  return sql.query(
    `SELECT id, nombre, descripcion, precio_hora::float AS "precioHora"
     FROM tipos_trabajo
     ORDER BY nombre`,
  )
}