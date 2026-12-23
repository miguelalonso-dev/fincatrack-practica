import type { Request, Response } from 'express'
import {
  obtenerTrabajos,
  buscarTipoId,
  crearTrabajo,
  actualizarTrabajo,
  borrarTrabajo,
  type DatosTrabajo,
} from '../services/trabajosService.js'

// Controller de trabajos: comprueba lo que llega (req), llama al service
// y manda la respuesta (res) con su código: 200, 201, 204, 400 o 404.
// No escribe SQL. Si la base de datos falla, Express 5 manda el error
// al middleware de errores de app.ts, que responde con un 500.

const VARIEDADES = ['Hass', 'Bacon']
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/
const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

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

// Respuesta 404 cuando el trabajo no existe
function noEncontrado(res: Response) {
  res.status(404).json({ error: 'Trabajo no encontrado' })
}

// GET /api/trabajos
export async function listarTrabajos(_req: Request, res: Response) {
  res.json(await obtenerTrabajos())
}

// POST /api/trabajos
export async function nuevoTrabajo(req: Request, res: Response) {
  const resultado = validar(req.body ?? {})
  if ('error' in resultado) {
    res.status(400).json(resultado)
    return
  }
  const tipoId = await buscarTipoId(resultado.datos.tipo)
  if (!tipoId) {
    res.status(400).json({ error: 'Ese tipo de trabajo no existe' })
    return
  }
  res.status(201).json(await crearTrabajo(resultado.datos, tipoId))
}

// PUT /api/trabajos/:id
export async function editarTrabajo(req: Request<{ id: string }>, res: Response) {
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
  const tipoId = await buscarTipoId(resultado.datos.tipo)
  if (!tipoId) {
    res.status(400).json({ error: 'Ese tipo de trabajo no existe' })
    return
  }
  const trabajo = await actualizarTrabajo(id, resultado.datos, tipoId)
  if (!trabajo) {
    noEncontrado(res)
    return
  }
  res.json(trabajo)
}

// DELETE /api/trabajos/:id
export async function eliminarTrabajo(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params
  if (!FORMATO_UUID.test(id)) {
    noEncontrado(res)
    return
  }
  const borrado = await borrarTrabajo(id)
  if (!borrado) {
    noEncontrado(res)
    return
  }
  res.status(204).end()
}