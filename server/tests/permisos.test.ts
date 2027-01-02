import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Pruebas de permisos: sin iniciar sesión no se puede escribir.
process.env.DATABASE_URL ??= 'postgresql://prueba:prueba@localhost/prueba'

vi.mock('../src/services/trabajosService.js', () => ({
  obtenerTrabajos: vi.fn(),
  buscarTipoId: vi.fn(),
  crearTrabajo: vi.fn(),
  actualizarTrabajo: vi.fn(),
  borrarTrabajo: vi.fn(),
}))
vi.mock('../src/services/parcelasService.js', () => ({ obtenerParcelas: vi.fn() }))
vi.mock('../src/services/sesionService.js', () => ({ usuarioDeSesion: vi.fn() }))

const service = await import('../src/services/trabajosService.js')
const { obtenerParcelas } = await import('../src/services/parcelasService.js')
const { usuarioDeSesion } = await import('../src/services/sesionService.js')
const { app } = await import('../src/app.js')

const ID = '3de87b15-c5f7-4b62-9670-761ad1002e50'

beforeEach(() => {
  vi.clearAllMocks()
  // Solo existe una sesión: la del token "bueno"
  vi.mocked(usuarioDeSesion).mockImplementation(async (token) =>
    token === 'bueno' ? { id: '1', nombre: 'maikel' } : null,
  )
})

const escrituras = [
  ['POST', () => request(app).post('/api/trabajos').send({})],
  ['PUT', () => request(app).put(`/api/trabajos/${ID}`).send({})],
  ['DELETE', () => request(app).delete(`/api/trabajos/${ID}`)],
] as const

describe.each(escrituras)('%s sin permiso', (_metodo, pedir) => {
  it('sin sesión responde 401 y no toca la base de datos', async () => {
    const res = await pedir()
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Tienes que iniciar sesión' })
    expect(usuarioDeSesion).not.toHaveBeenCalled()
    expect(service.crearTrabajo).not.toHaveBeenCalled()
    expect(service.actualizarTrabajo).not.toHaveBeenCalled()
    expect(service.borrarTrabajo).not.toHaveBeenCalled()
  })

  it('con una sesión caducada o inventada responde 401', async () => {
    const res = await pedir().set('Cookie', 'sesion=inventado')
    expect(res.status).toBe(401)
  })

  it('la antigua clave de administrador ya no sirve', async () => {
    const res = await pedir().set('Authorization', 'Bearer clave-de-prueba')
    expect(res.status).toBe(401)
  })
})

it('con la sesión iniciada se puede borrar', async () => {
  vi.mocked(service.borrarTrabajo).mockResolvedValue(true)
  const res = await request(app).delete(`/api/trabajos/${ID}`).set('Cookie', 'otra=1; sesion=bueno')
  expect(res.status).toBe(204)
})

it('leer los trabajos y las parcelas sigue siendo público', async () => {
  vi.mocked(service.obtenerTrabajos).mockResolvedValue([])
  vi.mocked(obtenerParcelas).mockResolvedValue([{ id: '1', nombre: 'Parcela 1', trabajos: 3 }])
  expect((await request(app).get('/api/trabajos')).status).toBe(200)
  const res = await request(app).get('/api/parcelas')
  expect(res.status).toBe(200)
  expect(res.body[0].nombre).toBe('Parcela 1')
})
