import express from 'express'
import cors from 'cors'
import { tiposRouter } from './routes/tipos'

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

// Las rutas de los tipos de trabajo cuelgan de /api/tipos
app.use('/api/tipos', tiposRouter)