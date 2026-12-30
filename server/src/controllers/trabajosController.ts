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

const VARIEDADES = ['Hass', 'Bacon', 'Naranjo', 'Limonero']
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/
const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Límites que coinciden con las columnas de la base de datos (schema.sql)
const MAX_PARCELA = 50 // VARCHAR(50)
const MAX_TIPO = 50 // VARCHAR(50) en tipos_trabajo
const MAX_DESCRIPCION = 500
const MAX_HORAS = 999.99 // NUMERIC(5, 2)
const MAX_PRECIO = 999999.99 // NUMERIC(8, 2)
const MAX_GASTO = 99999999.99 // NUMERIC(10, 2)

// Comprueba que la fecha existe de verdad (2026-02-31 no existe)
function esFechaReal(fecha: string): boolean {
  if (!FORMATO_FECHA.test(fecha)) return false
  const d = new Date(`${fecha}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha
}

// Un número de verdad (no texto, ni NaN, ni Infinity)
function esNumero(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor)
}

// Comprueba lo que llega del frontend: devuelve un error o los datos limpios
function validar(body: unknown): { error: string } | { datos: DatosTrabajo } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { error: 'Faltan los datos del trabajo' }
  const { fecha, parcela, variedad, tipo, descripcion, horas, precioHora, gasto } = body as Record<string, unknown>
  if (typeof fecha !== 'string' || !esFechaReal(fecha)) return { error: 'La fecha no es válida' }
  if (typeof parcela !== 'string' || !parcela.trim()) return { error: 'Indica la parcela' }
  if (parcela.trim().length > MAX_PARCELA) return { error: `La parcela no puede tener más de ${MAX_PARCELA} caracteres` }
  if (typeof variedad !== 'string' || !VARIEDADES.includes(variedad)) return { error: 'La variedad tiene que ser Hass, Bacon, Naranjo o Limonero' }
  if (typeof tipo !== 'string' || !tipo.trim()) return { error: 'Indica el tipo de trabajo' }
  if (tipo.trim().length > MAX_TIPO) return { error: 'Ese tipo de trabajo no existe' }
  if (descripcion != null && typeof descripcion !== 'string') return { error: 'La descripción tiene que ser un texto' }
  if (typeof descripcion === 'string' && descripcion.trim().length > MAX_DESCRIPCION) return { error: `La descripción no puede tener más de ${MAX_DESCRIPCION} caracteres` }
  if (!esNumero(gasto) || gasto < 0 || gasto > MAX_GASTO) return { error: 'El gasto tiene que ser un número de 0 o más' }
  if (horas != null && (!esNumero(horas) || horas <= 0 || horas > MAX_HORAS)) return { error: 'Las horas tienen que ser más de 0 y menos de 1000' }
  if (precioHora != null && (!esNumero(precioHora) || precioHora < 0 || precioHora > MAX_PRECIO)) return { error: 'El precio por hora no es válido' }
  return {
    datos: {
      fecha,
      parcela: parcela.trim(),
      variedad,
      tipo: tipo.trim(),
      descripcion: typeof descripcion === 'string' ? descripcion.trim() : '',
      horas: esNumero(horas) ? horas : null,
      precioHora: esNumero(precioHora) ? precioHora : null,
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
  const resultado = validar(req.body)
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
  const resultado = validar(req.body)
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