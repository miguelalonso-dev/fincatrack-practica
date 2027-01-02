import type { Request, Response } from 'express'
import { leerToken, NOMBRE_COOKIE, OPCIONES_COOKIE } from '../lib/cookieSesion.js'
import { cerrarSesion, DIAS_SESION, entrar, usuarioDeSesion } from '../services/sesionService.js'

const MAX_NOMBRE = 30 // VARCHAR(30) en usuarios
const MAX_CLAVE = 200

// GET /api/sesion: quién ha entrado (usuario: null si nadie)
export async function verSesion(req: Request, res: Response) {
  const token = leerToken(req)
  const usuario = token ? await usuarioDeSesion(token) : null
  res.set('Cache-Control', 'no-store')
  res.json({ usuario: usuario?.nombre ?? null })
}

// POST /api/sesion: entrar
export async function iniciarSesion(req: Request, res: Response) {
  const { usuario, clave } = (req.body ?? {}) as Record<string, unknown>
  if (typeof usuario !== 'string' || !usuario.trim() || usuario.trim().length > MAX_NOMBRE) {
    res.status(400).json({ error: 'Escribe tu usuario' })
    return
  }
  if (typeof clave !== 'string' || !clave || clave.length > MAX_CLAVE) {
    res.status(400).json({ error: 'Escribe tu contraseña' })
    return
  }

  const resultado = await entrar(usuario.trim(), clave, req.ip ?? 'desconocida')
  if ('fallo' in resultado) {
    if (resultado.fallo === 'bloqueado') {
      res.status(429).json({ error: 'Demasiados intentos. Espera 15 minutos' })
    } else {
      // No se dice cuál de los dos está mal: sería una pista
      res.status(401).json({ error: 'Usuario o contraseña incorrectos' })
    }
    return
  }

  res.cookie(NOMBRE_COOKIE, resultado.token, { ...OPCIONES_COOKIE, maxAge: DIAS_SESION * 24 * 60 * 60 * 1000 })
  res.json({ usuario: resultado.usuario.nombre })
}

// DELETE /api/sesion: salir
export async function salir(req: Request, res: Response) {
  const token = leerToken(req)
  if (token) await cerrarSesion(token)
  res.clearCookie(NOMBRE_COOKIE, OPCIONES_COOKIE)
  res.status(204).end()
}
