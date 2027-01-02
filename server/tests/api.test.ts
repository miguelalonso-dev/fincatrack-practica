import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Las pruebas no usan la base de datos de verdad.
// db.ts exige DATABASE_URL, así que le damos una falsa (nunca se conecta).
process.env.DATABASE_URL ??= 'postgresql://prueba:prueba@localhost/prueba'

// Sustituimos el service de trabajos por funciones falsas (mocks).
// Gracias a las capas, podemos probar routes y controllers sin tocar Neon.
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

// Un trabajo válido, como lo manda el formulario
const trabajoValido = {
  fecha: '2026-12-23',
  parcela: 'Parcela 4',
  variedad: 'Hass',
  tipo: 'Riego',
  descripcion: '',
  horas: 2,
  precioHora: 6,
  gasto: 12,
}
const ID = '3de87b15-c5f7-4b62-9670-761ad1002e50'

// Antes de cada prueba, los mocks empiezan de cero
beforeEach(() => {
  vi.clearAllMocks()
})

describe('GET /api/salud', () => {
  it('responde 200 con ok: true', async () => {
    const res = await cliente.get('/api/salud')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ok: true })
  })
})

describe('GET /api/trabajos', () => {
  it('devuelve la lista que le da el service', async () => {
    vi.mocked(service.obtenerTrabajos).mockResolvedValue([{ id: ID, ...trabajoValido }])
    const res = await cliente.get('/api/trabajos')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].parcela).toBe('Parcela 4')
  })

  it('responde 500 si la base de datos falla', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { })
    vi.mocked(service.obtenerTrabajos).mockRejectedValue(new Error('Neon caído'))
    const res = await cliente.get('/api/trabajos')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'Error en el servidor' })
  })
})

describe('POST /api/trabajos', () => {
  it('crea un trabajo válido y responde 201', async () => {
    vi.mocked(service.buscarTipoId).mockResolvedValue('id-del-riego')
    vi.mocked(service.crearTrabajo).mockResolvedValue({ id: ID, ...trabajoValido })
    const res = await cliente.post('/api/trabajos').send(trabajoValido)
    expect(res.status).toBe(201)
    expect(res.body.gasto).toBe(12)
    expect(service.crearTrabajo).toHaveBeenCalledOnce()
  })

  it('responde 400 si la fecha no es válida', async () => {
    const res = await cliente.post('/api/trabajos').send({ ...trabajoValido, fecha: '23/12/2026' })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'La fecha no es válida' })
    expect(service.crearTrabajo).not.toHaveBeenCalled()
  })

  it('responde 400 si la variedad no es Hass ni Bacon', async () => {
    const res = await cliente.post('/api/trabajos').send({ ...trabajoValido, variedad: 'Reed' })
    expect(res.status).toBe(400)
    expect(res.body.error).toBe('La variedad tiene que ser Hass, Bacon, Naranjo o Limonero')
  })

  it('responde 400 si el gasto es negativo', async () => {
    const res = await cliente.post('/api/trabajos').send({ ...trabajoValido, gasto: -5 })
    expect(res.status).toBe(400)
  })

  it('responde 400 si el tipo no existe', async () => {
    vi.mocked(service.buscarTipoId).mockResolvedValue(null)
    const res = await cliente.post('/api/trabajos').send({ ...trabajoValido, tipo: 'Inventado' })
    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Ese tipo de trabajo no existe')
  })
})

describe('PUT /api/trabajos/:id', () => {
  it('edita un trabajo y responde 200', async () => {
    vi.mocked(service.buscarTipoId).mockResolvedValue('id-del-riego')
    vi.mocked(service.actualizarTrabajo).mockResolvedValue({ id: ID, ...trabajoValido, horas: 3, gasto: 18 })
    const res = await cliente.put(`/api/trabajos/${ID}`).send({ ...trabajoValido, horas: 3, gasto: 18 })
    expect(res.status).toBe(200)
    expect(res.body.gasto).toBe(18)
  })

  it('responde 404 si el id no es un UUID', async () => {
    const res = await cliente.put('/api/trabajos/123').send(trabajoValido)
    expect(res.status).toBe(404)
  })

  it('responde 404 si el trabajo no existe', async () => {
    vi.mocked(service.buscarTipoId).mockResolvedValue('id-del-riego')
    vi.mocked(service.actualizarTrabajo).mockResolvedValue(undefined)
    const res = await cliente.put(`/api/trabajos/${ID}`).send(trabajoValido)
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Trabajo no encontrado' })
  })
})

describe('DELETE /api/trabajos/:id', () => {
  it('borra un trabajo y responde 204', async () => {
    vi.mocked(service.borrarTrabajo).mockResolvedValue(true)
    const res = await cliente.delete(`/api/trabajos/${ID}`)
    expect(res.status).toBe(204)
  })

  it('responde 404 si el trabajo no existe', async () => {
    vi.mocked(service.borrarTrabajo).mockResolvedValue(false)
    const res = await cliente.delete(`/api/trabajos/${ID}`)
    expect(res.status).toBe(404)
  })
})