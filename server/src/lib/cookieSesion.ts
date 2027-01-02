import type { CookieOptions, Request } from 'express'

// La cookie de la sesión.
// El prefijo __Host- obliga al navegador a usar HTTPS y esta web exacta. En local no hay HTTPS.
const EN_VERCEL = Boolean(process.env.VERCEL)
export const NOMBRE_COOKIE = EN_VERCEL ? '__Host-sesion' : 'sesion'

export const OPCIONES_COOKIE: CookieOptions = {
  httpOnly: true, // JavaScript no puede leerla: un script malicioso no puede robarla
  secure: EN_VERCEL, // solo viaja por HTTPS
  sameSite: 'strict', // no se manda si la petición viene de otra web
  path: '/',
}

// Busca el token en la cabecera "Cookie: a=1; sesion=abc"
export function leerToken(req: Request): string | undefined {
  const cookies = req.headers.cookie?.split(';').map((c) => c.trim()) ?? []
  return cookies.find((c) => c.startsWith(`${NOMBRE_COOKIE}=`))?.slice(NOMBRE_COOKIE.length + 1)
}
