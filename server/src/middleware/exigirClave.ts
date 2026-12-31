import { createHash, timingSafeEqual } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'

// Resumen SHA-256: siempre ocupa 32 bytes, así se pueden comparar claves de distinto largo
function resumir(texto: string) {
  return createHash('sha256').update(texto).digest()
}

// Middleware: solo deja pasar si la petición trae la cabecera "Authorization: Bearer <clave>"
export function exigirClave(req: Request, res: Response, next: NextFunction) {
  const claveCorrecta = process.env.CLAVE_ADMIN

  // Si falta la clave en el servidor, no se permite escribir a nadie
  if (!claveCorrecta) {
    console.error('Falta CLAVE_ADMIN: la escritura está desactivada')
    res.status(503).json({ error: 'La escritura está desactivada en el servidor' })
    return
  }

  const claveRecibida = req.get('Authorization')?.replace(/^Bearer /, '') ?? ''

  // timingSafeEqual tarda siempre lo mismo: el tiempo de respuesta no da pistas sobre la clave
  if (!timingSafeEqual(resumir(claveRecibida), resumir(claveCorrecta))) {
    res.status(401).json({ error: 'Necesitas la clave de administrador' })
    return
  }

  next()
}
