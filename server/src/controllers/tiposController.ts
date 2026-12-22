import type { Request, Response } from 'express'
import { obtenerTipos } from '../services/tiposService.js'

// Controller: recibe la petición (req) y manda la respuesta (res).
// No escribe SQL: le pide los datos al service.

// GET /api/tipos
export async function listarTipos(_req: Request, res: Response) {
  try {
    const tipos = await obtenerTipos()
    res.json(tipos)
  } catch (error) {
    // El error completo, solo en la consola del servidor
    console.error('Error al leer los tipos:', error)
    // Al usuario, un mensaje general
    res.status(500).json({ error: 'No se pudieron cargar los tipos de trabajo' })
  }
}