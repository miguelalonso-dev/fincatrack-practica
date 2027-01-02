import { pedir } from './pedir'

interface Respuesta {
  usuario: string | null
}

// GET /api/sesion: el nombre de quien ha entrado, o null
export async function verSesion(): Promise<string | null> {
  return (await pedir<Respuesta>('/api/sesion')).usuario
}

// POST /api/sesion: entra y devuelve el nombre
export async function iniciarSesion(usuario: string, clave: string): Promise<string | null> {
  const cuerpo = JSON.stringify({ usuario, clave })
  return (await pedir<Respuesta>('/api/sesion', { method: 'POST', body: cuerpo })).usuario
}

// DELETE /api/sesion: sale
export async function cerrarSesion(): Promise<void> {
  await pedir<void>('/api/sesion', { method: 'DELETE' })
}
