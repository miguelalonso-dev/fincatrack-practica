import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { soloOrigenesPermitidos } from './middleware/origen.js'
import { parcelasRouter } from './routes/parcelas.js'
import { sesionRouter } from './routes/sesion.js'
import { tiposRouter } from './routes/tipos.js'
import { trabajosRouter } from './routes/trabajos.js'

// La aplicación de Express: aquí se juntan todas las rutas
export const app = express()

// Vercel está delante del servidor: así la IP del usuario se lee bien (para el límite de peticiones)
app.set('trust proxy', 1)

// Cabeceras de seguridad (quita X-Powered-By, evita que la API se cargue dentro de otra web, etc.)
app.use(helmet())

// Solo estas webs pueden llamar a la API desde el navegador
const ORIGENES_PERMITIDOS = ['http://localhost:5173', 'https://fincatrack-practica.vercel.app']
app.use(cors({ origin: ORIGENES_PERMITIDOS }))

// Y solo ellas pueden cambiar algo (CSRF: otra web que aproveche una sesión abierta)
app.use(soloOrigenesPermitidos(ORIGENES_PERMITIDOS))

// Convierte el cuerpo JSON en un objeto (req.body). Máximo 10 kB: un trabajo ocupa mucho menos
app.use(express.json({ limit: '10kb' }))

// Límite de peticiones: 300 cada 15 minutos por IP, para frenar abusos
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiadas peticiones. Prueba dentro de unos minutos' },
  }),
)

// GET /api/salud: para comprobar que el servidor está vivo
app.get('/api/salud', (_req, res) => {
  res.json({ ok: true })
})

// Las rutas de la API
app.use('/api/sesion', sesionRouter)
app.use('/api/parcelas', parcelasRouter)
app.use('/api/tipos', tiposRouter)
app.use('/api/trabajos', trabajosRouter)

// Cualquier otra dirección: 404 en JSON
app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' })
})

// Si algo falla, Express 5 llega aquí solo
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // Errores al leer el cuerpo: JSON mal escrito (400) o demasiado grande (413)
  const tipo = (error as { type?: string }).type
  if (tipo === 'entity.parse.failed') {
    res.status(400).json({ error: 'El JSON no es válido' })
    return
  }
  if (tipo === 'entity.too.large') {
    res.status(413).json({ error: 'Los datos son demasiado grandes' })
    return
  }
  // Cualquier otro error: el detalle a la consola del servidor; al usuario, un mensaje general
  console.error('Error en el servidor:', error)
  res.status(500).json({ error: 'Error en el servidor' })
})

// Para Vercel: la app se exporta por defecto y Vercel la ejecuta como una función
export default app