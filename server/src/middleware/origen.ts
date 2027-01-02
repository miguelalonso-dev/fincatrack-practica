import type { NextFunction, Request, Response } from 'express'

// Middleware: rechaza los cambios (POST, PUT, DELETE) que vienen de otra página web.
// El navegador pone la cabecera Origin y la página no puede falsificarla.
export function soloOrigenesPermitidos(permitidos: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const origen = req.get('Origin')
    const soloLee = ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
    if (!soloLee && origen && !permitidos.includes(origen)) {
      res.status(403).json({ error: 'Origen no permitido' })
      return
    }
    next()
  }
}
