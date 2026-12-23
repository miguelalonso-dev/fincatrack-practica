import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Pruebas de GET /api/tipos con el service de tipos falso
process.env.DATABASE_URL ??= 'postgresql://prueba:prueba@localhost/prueba'

vi.mock('../src/services/tiposService.js', () => ({
  obtenerTipos: vi.fn(),
}))

const { obtenerTipos } = await import('../src/services/tiposService.js')
const { app } = await import('../src/app.js')

beforeEach(() => {
  vi.clearAllMocks()
})

describe('GET /api/tipos', () => {
  it('devuelve los tipos con su tarifa', async () => {
    vi.mocked(obtenerTipos).mockResolvedValue([
      { id: '1', nombre: 'Poda', descripcion: 'Poda y tala de ramas', precioHora: 16 },
      { id: '2', nombre: 'Otro', descripcion: 'Otros trabajos', precioHora: null },
    ])
    const res = await request(app).get('/api/tipos')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(res.body[0].precioHora).toBe(16)
    expect(res.body[1].precioHora).toBeNull()
  })

  it('responde 500 con un mensaje general si la base de datos falla', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(obtenerTipos).mockRejectedValue(new Error('Neon caído'))
    const res = await request(app).get('/api/tipos')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'No se pudieron cargar los tipos de trabajo' })
  })
})