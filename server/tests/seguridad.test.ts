import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Pruebas de seguridad de la API: cabeceras, CORS, cuerpo de la petición,
// rutas que no existen e intentos de inyección.
process.env.DATABASE_URL ??= 'postgresql://prueba:prueba@localhost/prueba'

vi.mock('../src/services/trabajosService.js', () => ({
  obtenerTrabajos: vi.fn(),
  buscarTipoId: vi.fn(),
  crearTrabajo: vi.fn(),
  actualizarTrabajo: vi.fn(),
  borrarTrabajo: vi.fn(),
}))

// La sesión también es falsa: cualquier cookie vale como sesión iniciada
vi.mock('../src/services/sesionService.js', () => ({
  usuarioDeSesion: vi.fn(async () => ({ id: '1', nombre: 'prueba' })),
}))

const service = await import('../src/services/trabajosService.js')
const { app } = await import('../src/app.js')

// Hace las peticiones con la sesión iniciada
const cliente = request.agent(app).set('Cookie', 'sesion=token-de-prueba')

const valido = {
  fecha: '2026-12-23',
  parcela: 'Parcela 4',
  variedad: 'Hass',
  tipo: 'Riego',
  descripcion: '',
  horas: 2,
  precioHora: 6,
  gasto: 12,
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(service.obtenerTrabajos).mockResolvedValue([])
  vi.mocked(service.buscarTipoId).mockResolvedValue('id-del-riego')
  vi.mocked(service.crearTrabajo).mockImplementation(async (d) => ({ id: 'nuevo', ...d }))
})

describe('Cabeceras de seguridad (helmet)', () => {
  it('no dice que el servidor es Express (sin X-Powered-By)', async () => {
    const res = await cliente.get('/api/salud')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })

  it('impide que el navegador adivine el tipo de contenido', async () => {
    const res = await cliente.get('/api/salud')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
  })

  it('impide cargar la API dentro de otra web (clickjacking)', async () => {
    const res = await cliente.get('/api/salud')
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN')
  })

  it('envía una política de seguridad de contenido', async () => {
    const res = await cliente.get('/api/salud')
    expect(res.headers['content-security-policy']).toContain("default-src 'self'")
  })

  it('responde siempre en JSON', async () => {
    const res = await cliente.get('/api/trabajos')
    expect(res.headers['content-type']).toContain('application/json')
  })
})

describe('CORS: quién puede llamar a la API desde el navegador', () => {
  it('permite la app desplegada en Vercel', async () => {
    const res = await cliente.get('/api/salud').set('Origin', 'https://fincatrack-practica.vercel.app')
    expect(res.headers['access-control-allow-origin']).toBe('https://fincatrack-practica.vercel.app')
  })

  it('permite el frontend en local', async () => {
    const res = await cliente.get('/api/salud').set('Origin', 'http://localhost:5173')
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })

  it('no permite una web desconocida', async () => {
    const res = await cliente.get('/api/salud').set('Origin', 'https://web-maliciosa.com')
    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })
})

describe('CSRF: cambios que vienen de otra web', () => {
  it('rechaza un POST desde una web desconocida aunque haya sesión', async () => {
    const res = await cliente.post('/api/trabajos').set('Origin', 'https://web-maliciosa.com').send(valido)
    expect(res.status).toBe(403)
    expect(service.crearTrabajo).not.toHaveBeenCalled()
  })

  it('acepta un POST desde la app', async () => {
    const res = await cliente.post('/api/trabajos').set('Origin', 'https://fincatrack-practica.vercel.app').send(valido)
    expect(res.status).toBe(201)
  })
})

describe('El cuerpo de la petición', () => {
  it('responde 400 si el JSON está mal escrito (y no 500)', async () => {
    const res = await cliente
      .post('/api/trabajos')
      .set('Content-Type', 'application/json')
      .send('{"fecha": "2026-12-23", ')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'El JSON no es válido' })
  })

  it('responde 413 si los datos pasan de 10 kB', async () => {
    const res = await cliente
      .post('/api/trabajos')
      .send({ ...valido, descripcion: 'a'.repeat(20000) })
    expect(res.status).toBe(413)
    expect(res.body).toEqual({ error: 'Los datos son demasiado grandes' })
    expect(service.crearTrabajo).not.toHaveBeenCalled()
  })

  it('no acepta datos que no son JSON', async () => {
    const res = await cliente.post('/api/trabajos').type('form').send('fecha=2026-12-23&parcela=P4')
    expect(res.status).toBe(400)
    expect(service.crearTrabajo).not.toHaveBeenCalled()
  })
})

describe('Rutas y métodos que no existen', () => {
  it('una ruta que no existe da 404 en JSON', async () => {
    const res = await cliente.get('/api/usuarios')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Ruta no encontrada' })
  })

  it('un método que no existe da 404 (no se puede borrar toda la lista)', async () => {
    const res = await cliente.delete('/api/trabajos')
    expect(res.status).toBe(404)
    expect(service.borrarTrabajo).not.toHaveBeenCalled()
  })

  it('intentar salir de la carpeta (path traversal) da 404', async () => {
    const res = await cliente.get('/api/../server/.env')
    expect(res.status).toBe(404)
  })

  it('un id con inyección SQL en la URL da 404 y no llega a la base de datos', async () => {
    const res = await cliente.delete("/api/trabajos/1' OR '1'='1")
    expect(res.status).toBe(404)
    expect(service.borrarTrabajo).not.toHaveBeenCalled()
  })
})

describe('Errores internos', () => {
  it('no enseña el detalle del error al usuario', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(service.obtenerTrabajos).mockRejectedValue(
      new Error('password authentication failed for user neondb_owner'),
    )
    const res = await cliente.get('/api/trabajos')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'Error en el servidor' })
    expect(JSON.stringify(res.body)).not.toContain('neondb_owner')
  })
})

describe('Textos peligrosos se guardan como texto normal', () => {
  it('una inyección SQL en la parcela se trata como un dato, no como una orden', async () => {
    const res = await cliente
      .post('/api/trabajos')
      .send({ ...valido, parcela: "P4'; DROP TABLE trabajos; --" })
    expect(res.status).toBe(201)
        expect(service.crearTrabajo).toHaveBeenCalledWith(
      expect.objectContaining({ parcela: "P4'; DROP TABLE trabajos; --" }),
      'id-del-riego',
    )
  })

  it('un script en la descripción se devuelve como texto dentro de un JSON', async () => {
    const res = await cliente
      .post('/api/trabajos')
      .send({ ...valido, descripcion: '<script>alert(1)</script>' })
    expect(res.status).toBe(201)
    expect(res.headers['content-type']).toContain('application/json')
    expect(res.body.descripcion).toBe('<script>alert(1)</script>')
  })
})