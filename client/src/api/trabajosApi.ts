import type { Trabajo } from '../types'
import type { NuevoTrabajo } from '../components/FormularioTrabajo'
import { leerClave } from './clave'

// Así llega un trabajo del servidor: si no tiene horas o precio, vienen como null
type TrabajoApi = Omit<Trabajo, 'horas' | 'precioHora'> & {
  horas: number | null
  precioHora: number | null
}

// Cambia los null por undefined, que es lo que usa el resto de la app
function desdeApi(t: TrabajoApi): Trabajo {
  return { ...t, horas: t.horas ?? undefined, precioHora: t.precioHora ?? undefined }
}

// Hace la petición al servidor. Si responde con un error, lo lanza con su mensaje
async function pedir<T>(url: string, opciones?: RequestInit): Promise<T> {
  const clave = leerClave()
  const respuesta = await fetch(url, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      // La clave solo se manda si la persona la ha escrito
      ...(clave && { Authorization: `Bearer ${clave}` }),
    },
  })
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    throw new Error(cuerpo?.error ?? `Error ${respuesta.status}`)
  }
  // 204 = borrado, no trae contenido
  if (respuesta.status === 204) return undefined as T
  return respuesta.json() as Promise<T>
}

// GET /api/trabajos: todos los trabajos
export async function obtenerTrabajos(): Promise<Trabajo[]> {
  const lista = await pedir<TrabajoApi[]>('/api/trabajos')
  return lista.map(desdeApi)
}

// POST /api/trabajos: crea uno y devuelve el trabajo guardado (con su id)
export async function crearTrabajo(nuevo: NuevoTrabajo): Promise<Trabajo> {
  const creado = await pedir<TrabajoApi>('/api/trabajos', {
    method: 'POST',
    body: JSON.stringify(nuevo),
  })
  return desdeApi(creado)
}

// PUT /api/trabajos/:id: guarda los cambios de un trabajo
export async function editarTrabajo(trabajo: Trabajo): Promise<Trabajo> {
  const guardado = await pedir<TrabajoApi>(`/api/trabajos/${trabajo.id}`, {
    method: 'PUT',
    body: JSON.stringify(trabajo),
  })
  return desdeApi(guardado)
}

// DELETE /api/trabajos/:id: borra un trabajo
export async function borrarTrabajo(id: string): Promise<void> {
  await pedir<void>(`/api/trabajos/${id}`, { method: 'DELETE' })
}