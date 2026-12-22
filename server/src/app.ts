import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import { tiposRouter } from './routes/tipos.js'
import { trabajosRouter } from './routes/trabajos.js'

// La aplicación de Express: aquí se juntan todas las rutas
export const app = express()

// Deja que el frontend (otro puerto u otro dominio) pida datos al servidor
app.use(cors())

// Convierte el cuerpo de las peticiones JSON en un objeto (req.body)
app.use(express.json())

// GET /api/salud: para comprobar que el servidor está vivo
app.get('/api/salud', (_req, res) => {
  res.json({ ok: true })
})

// Las rutas de los tipos y de los trabajos
app.use('/api/tipos', tiposRouter)
app.use('/api/trabajos', trabajosRouter)

// Si una ruta falla, Express 5 llega aquí solo.
// El error completo, a la consola del servidor; al usuario, un mensaje general
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error en el servidor:', error)
  res.status(500).json({ error: 'Error en el servidor' })
})

// Para Vercel: la app se exporta por defecto y Vercel la ejecuta como una función
export default app