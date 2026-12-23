import { describe, it, expect } from 'vitest'
import request from 'supertest'

// Prueba del límite de peticiones (100 cada 15 minutos por IP).
// Va en su propio archivo para que el contador empiece de cero y no afecte a las demás pruebas.
process.env.DATABASE_URL ??= 'postgresql://prueba:prueba@localhost/prueba'

const { app } = await import('../src/app.js')

describe('Límite de peticiones', () => {
  it('deja pasar 100 peticiones y bloquea la 101 con 429', async () => {
    for (let i = 0; i < 100; i++) {
      const res = await request(app).get('/api/salud')
      expect(res.status).toBe(200)
    }
    const res = await request(app).get('/api/salud')
    expect(res.status).toBe(429)
    expect(res.body).toEqual({ error: 'Demasiadas peticiones. Prueba dentro de unos minutos' })
  })

  it('avisa del límite en las cabeceras', async () => {
    const res = await request(app).get('/api/salud')
    expect(res.headers['ratelimit-policy']).toBeDefined()
  })
})