import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import request from 'supertest'

// Pruebas de permisos: sin la clave de administrador no se puede escribir.
process.env.DATABASE_URL ??= 'postgresql://prueba:prueba@localhost/prueba'

vi.mock('../src/services/trabajosService.js', () => ({
  obtenerTrabajos: vi.fn(),
  buscarTipoId: vi.fn(),
  crearTrabajo: vi.fn(),
  actualizarTrabajo: vi.fn(),
  borrarTrabajo: vi.fn(),
}))

const service = await import('../src/services/trabajosService.js')
const { app } = await import('../src/app.js')

const ID = '3de87b15-c5f7-4b62-9670-761ad1002e50'

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('CLAVE_ADMIN', 'clave-de-prueba')
})
afterEach(() => {
  vi.unstubAllEnvs()
})

const escrituras = [
  ['POST', () => request(app).post('/api/trabajos').send({})],
  ['PUT', () => request(app).put(`/api/trabajos/${ID}`).send({})],
  ['DELETE', () => request(app).delete(`/api/trabajos/${ID}`)],
] as const

describe.each(escrituras)('%s sin permiso', (_metodo, pedir) => {
  it('sin clave responde 401 y no toca la base de datos', async () => {
    const res = await pedir()
    expect(res.status).toBe(401)
    expect(service.crearTrabajo).not.toHaveBeenCalled()
    expect(service.actualizarTrabajo).not.toHaveBeenCalled()
    expect(service.borrarTrabajo).not.toHaveBeenCalled()
  })

  it('con una clave incorrecta responde 401', async () => {
    const res = await pedir().set('Authorization', 'Bearer otra-clave')
    expect(res.status).toBe(401)
  })

  it('si el servidor no tiene clave configurada responde 503', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubEnv('CLAVE_ADMIN', '')
    const res = await pedir().set('Authorization', 'Bearer ')
    expect(res.status).toBe(503)
  })
})

it('con la clave correcta se puede borrar', async () => {
  vi.mocked(service.borrarTrabajo).mockResolvedValue(true)
  const res = await request(app).delete(`/api/trabajos/${ID}`).set('Authorization', 'Bearer clave-de-prueba')
  expect(res.status).toBe(204)
})

it('leer la lista sigue siendo público', async () => {
  vi.mocked(service.obtenerTrabajos).mockResolvedValue([])
  const res = await request(app).get('/api/trabajos')
  expect(res.status).toBe(200)
})
