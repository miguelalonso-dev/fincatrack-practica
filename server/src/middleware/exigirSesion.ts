import type { NextFunction, Request, Response } from 'express'
import { leerToken } from '../lib/cookieSesion.js'
import { usuarioDeSesion } from '../services/sesionService.js'

// Middleware: solo deja pasar si hay una sesión iniciada que no ha caducado
export async function exigirSesion(req: Request, res: Response, next: NextFunction) {
  const token = leerToken(req)
  if (!token || !(await usuarioDeSesion(token))) {
    res.status(401).json({ error: 'Tienes que iniciar sesión' })
    return
  }
  next()
}
