// Hace una petición al servidor. Si responde con un error, lo lanza con su mensaje.
// La cookie de la sesión la manda el navegador solo: aquí no se toca.
export async function pedir<T>(url: string, opciones?: RequestInit): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
  })
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    throw new Error(cuerpo?.error ?? `Error ${respuesta.status}`)
  }
  // 204 = borrado, no trae contenido
  if (respuesta.status === 204) return undefined as T
  return respuesta.json() as Promise<T>
}
