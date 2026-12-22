import { Router } from 'express'
import type { Response } from 'express'
import { sql } from '../lib/db.js'

// Las rutas de los trabajos: leer, crear, editar y borrar (CRUD)
export const trabajosRouter = Router()

const VARIEDADES = ['Hass', 'Bacon']
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/
const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// La consulta base: cada trabajo con el nombre de su tipo (JOIN),
// con los nombres que usa el frontend (camelCase) y los números como números
const SELECT_TRABAJOS = `
  SELECT t.id,
         TO_CHAR(t.fecha, 'YYYY-MM-DD') AS fecha,
         t.parcela,
         t.variedad,
         tt.nombre AS tipo,
         t.descripcion,
         t.horas::float AS horas,
         t.precio_hora::float AS "precioHora",
         t.gasto::float AS gasto
  FROM trabajos t
  INNER JOIN tipos_trabajo tt ON t.tipo_id = tt.id`

// Los datos de un trabajo, ya comprobados
interface DatosTrabajo {
  fecha: string
  parcela: string
  variedad: string
  tipo: string
  descripcion: string
  horas: number | null
  precioHora: number | null
  gasto: number
}

// Comprueba lo que llega del frontend: devuelve un error o los datos limpios
function validar(body: Record<string, unknown>): { error: string } | { datos: DatosTrabajo } {
  const { fecha, parcela, variedad, tipo, descripcion, horas, precioHora, gasto } = body
  if (typeof fecha !== 'string' || !FORMATO_FECHA.test(fecha)) return { error: 'La fecha no es válida' }
  if (typeof parcela !== 'string' || !parcela.trim()) return { error: 'Indica la parcela' }
  if (typeof variedad !== 'string' || !VARIEDADES.includes(variedad)) return { error: 'La variedad tiene que ser Hass o Bacon' }
  if (typeof tipo !== 'string' || !tipo.trim()) return { error: 'Indica el tipo de trabajo' }
  if (typeof gasto !== 'number' || gasto < 0) return { error: 'El gasto tiene que ser un número de 0 o más' }
  if (horas != null && (typeof horas !== 'number' || horas <= 0)) return { error: 'Las horas tienen que ser más de 0' }
  if (precioHora != null && (typeof precioHora !== 'number' || precioHora < 0)) return { error: 'El precio por hora no puede ser negativo' }
  return {
    datos: {
      fecha,
      parcela: parcela.trim(),
      variedad,
      tipo: tipo.trim(),
      descripcion: typeof descripcion === 'string' ? descripcion.trim() : '',
      horas: typeof horas === 'number' ? horas : null,
      precioHora: typeof precioHora === 'number' ? precioHora : null,
      gasto,
    },
  }
}

// Busca el id de un tipo por su nombre ('Poda' → su UUID). Si no existe, null
async function buscarTipoId(nombre: string): Promise<string | null> {
  const filas = await sql.query('SELECT id FROM tipos_trabajo WHERE nombre = $1', [nombre])
  return filas.length > 0 ? filas[0].id : null
}

// Lee un trabajo por su id, con el nombre de su tipo
async function leerTrabajo(id: string) {
  const filas = await sql.query(`${SELECT_TRABAJOS} WHERE t.id = $1`, [id])
  return filas[0]
}

// Respuesta 404 cuando el trabajo no existe
function noEncontrado(res: Response) {
  res.status(404).json({ error: 'Trabajo no encontrado' })
}

// GET /api/trabajos: todos los trabajos, del más nuevo al más viejo
trabajosRouter.get('/', async (_req, res) => {
  const trabajos = await sql.query(`${SELECT_TRABAJOS} ORDER BY t.fecha DESC, t.creado_en DESC`)
  res.json(trabajos)
})

// POST /api/trabajos: apuntar un trabajo nuevo
trabajosRouter.post('/', async (req, res) => {
  const resultado = validar(req.body ?? {})
  if ('error' in resultado) {
    res.status(400).json(resultado)
    return
  }
  const d = resultado.datos
  const tipoId = await buscarTipoId(d.tipo)
  if (!tipoId) {
    res.status(400).json({ error: 'Ese tipo de trabajo no existe' })
    return
  }
  const filas = await sql.query(
    `INSERT INTO trabajos (fecha, parcela, variedad, descripcion, horas, precio_hora, gasto, tipo_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [d.fecha, d.parcela, d.variedad, d.descripcion, d.horas, d.precioHora, d.gasto, tipoId],
  )
  res.status(201).json(await leerTrabajo(filas[0].id))
})

// PUT /api/trabajos/:id: editar un trabajo
trabajosRouter.put('/:id', async (req, res) => {
  const { id } = req.params
  if (!FORMATO_UUID.test(id)) {
    noEncontrado(res)
    return
  }
  const resultado = validar(req.body ?? {})
  if ('error' in resultado) {
    res.status(400).json(resultado)
    return
  }
  const d = resultado.datos
  const tipoId = await buscarTipoId(d.tipo)
  if (!tipoId) {
    res.status(400).json({ error: 'Ese tipo de trabajo no existe' })
    return
  }
  const filas = await sql.query(
    `UPDATE trabajos
     SET fecha = $1, parcela = $2, variedad = $3, descripcion = $4,
         horas = $5, precio_hora = $6, gasto = $7, tipo_id = $8
     WHERE id = $9
     RETURNING id`,
    [d.fecha, d.parcela, d.variedad, d.descripcion, d.horas, d.precioHora, d.gasto, tipoId, id],
  )
  if (filas.length === 0) {
    noEncontrado(res)
    return
  }
  res.json(await leerTrabajo(id))
})

// DELETE /api/trabajos/:id: borrar un trabajo
trabajosRouter.delete('/:id', async (req, res) => {
  const { id } = req.params
  if (!FORMATO_UUID.test(id)) {
    noEncontrado(res)
    return
  }
  const filas = await sql.query('DELETE FROM trabajos WHERE id = $1 RETURNING id', [id])
  if (filas.length === 0) {
    noEncontrado(res)
    return
  }
  res.status(204).end()
})