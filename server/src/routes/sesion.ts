import { Router } from 'express'
import { iniciarSesion, salir, verSesion } from '../controllers/sesionController.js'

export const sesionRouter = Router()

sesionRouter.get('/', verSesion) // GET    /api/sesion
sesionRouter.post('/', iniciarSesion) // POST   /api/sesion
sesionRouter.delete('/', salir) // DELETE /api/sesion
