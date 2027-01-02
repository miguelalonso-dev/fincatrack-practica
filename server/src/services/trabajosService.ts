import { sql } from '../lib/db.js'
import { buscarOCrearParcela } from './parcelasService.js'

// Service de trabajos: todas las consultas SQL de los trabajos.
// No sabe nada de Express: recibe datos ya comprobados y devuelve filas.

// Los datos de un trabajo, ya comprobados por el controller
export interface DatosTrabajo {
  fecha: string
  parcela: string
  variedad: string
  tipo: string
  descripcion: string
  horas: number | null
  precioHora: number | null
  gasto: number
}

// La consulta base: cada trabajo con el nombre de su tipo y de su parcela (JOIN),
// con los nombres que usa el frontend (camelCase) y los números como números
const SELECT_TRABAJOS = `
  SELECT t.id,
         TO_CHAR(t.fecha, 'YYYY-MM-DD') AS fecha,
         p.nombre AS parcela,
         t.variedad,
         tt.nombre AS tipo,
         t.descripcion,
         t.horas::float AS horas,
         t.precio_hora::float AS "precioHora",
         t.gasto::float AS gasto
  FROM trabajos t
  INNER JOIN tipos_trabajo tt ON t.tipo_id = tt.id
  INNER JOIN parcelas p ON t.parcela_id = p.id`

// Todos los trabajos, del más nuevo al más viejo
export async function obtenerTrabajos() {
  return sql.query(`${SELECT_TRABAJOS} ORDER BY t.fecha DESC, t.creado_en DESC`)
}

// Un trabajo por su id, con el nombre de su tipo (undefined si no existe)
export async function obtenerTrabajo(id: string) {
  const filas = await sql.query(`${SELECT_TRABAJOS} WHERE t.id = $1`, [id])
  return filas[0]
}

// Busca el id de un tipo por su nombre ('Poda' → su UUID). Si no existe, null
export async function buscarTipoId(nombre: string): Promise<string | null> {
  const filas = await sql.query('SELECT id FROM tipos_trabajo WHERE nombre = $1', [nombre])
  return filas.length > 0 ? filas[0].id : null
}

// Guarda un trabajo nuevo y lo devuelve completo
export async function crearTrabajo(d: DatosTrabajo, tipoId: string) {
  const parcelaId = await buscarOCrearParcela(d.parcela)
  const filas = await sql.query(
    `INSERT INTO trabajos (fecha, parcela_id, variedad, descripcion, horas, precio_hora, gasto, tipo_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [d.fecha, parcelaId, d.variedad, d.descripcion, d.horas, d.precioHora, d.gasto, tipoId],
  )
  return obtenerTrabajo(filas[0].id)
}

// Cambia un trabajo. Devuelve el trabajo editado, o undefined si no existe
export async function actualizarTrabajo(id: string, d: DatosTrabajo, tipoId: string) {
  const parcelaId = await buscarOCrearParcela(d.parcela)
  const filas = await sql.query(
    `UPDATE trabajos
     SET fecha = $1, parcela_id = $2, variedad = $3, descripcion = $4,
         horas = $5, precio_hora = $6, gasto = $7, tipo_id = $8
     WHERE id = $9
     RETURNING id`,
    [d.fecha, parcelaId, d.variedad, d.descripcion, d.horas, d.precioHora, d.gasto, tipoId, id],
  )
  return filas.length > 0 ? obtenerTrabajo(id) : undefined
}

// Borra un trabajo. Devuelve true si existía y false si no
export async function borrarTrabajo(id: string): Promise<boolean> {
  const filas = await sql.query('DELETE FROM trabajos WHERE id = $1 RETURNING id', [id])
  return filas.length > 0
}