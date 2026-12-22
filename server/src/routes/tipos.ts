import { Router } from 'express'
import { sql } from '../lib/db.js'

// Un "router" agrupa las rutas de una misma cosa: aquí, los tipos de trabajo
export const tiposRouter = Router()

// GET /api/tipos: todos los tipos de trabajo con su tarifa, ordenados por nombre
tiposRouter.get('/', async (_req, res) => {
  try {
    const tipos = await sql.query(
      `SELECT id, nombre, descripcion, precio_hora::float AS "precioHora"
       FROM tipos_trabajo
       ORDER BY nombre`,
    )
    res.json(tipos)
  } catch (error) {
    // El error completo, solo en la consola del servidor
    console.error('Error al leer los tipos:', error)
    // Al usuario, un mensaje general
    res.status(500).json({ error: 'No se pudieron cargar los tipos de trabajo' })
  }
})