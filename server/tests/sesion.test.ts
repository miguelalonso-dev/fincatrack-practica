import { createHash } from 'node:crypto'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Pruebas del inicio de sesión, desde la petición hasta la consulta SQL.
// La base de datos es de mentira: guarda los intentos y las sesiones en memoria.
const bd = vi.hoisted(() => ({
  usuario: { id: 'u1', nombre: 'Maikel', clave_hash: '' },
  intentos: [] as { id: number; origen: unknown }[],
  sesiones: [] as unknown[],
  siguiente: 1,
}))

vi.mock('../src/lib/db.js', () => ({
  sql: {
    query: vi.fn(async (texto: string, valores: unknown[] = []) => {
      await new Promise((r) => setTimeout(r, 2)) // la red tarda un poco
      if (texto.startsWith('INSERT INTO intentos_login')) {
        const id = bd.siguiente++
        bd.intentos.push({ id, origen: valores[0] })
        return [{ id }]
      }
      if (texto.includes('FROM intentos_login WHERE origen') && texto.startsWith('SELECT'))
        return [{ n: bd.intentos.filter((i) => i.origen === valores[0]).length }]
      if (texto.startsWith('DELETE FROM intentos_login WHERE id'))
        bd.intentos = bd.intentos.filter((i) => i.id !== valores[0])
      if (texto.startsWith('DELETE FROM intentos_login WHERE origen'))
        bd.intentos = bd.intentos.filter((i) => i.origen !== valores[0])
      if (texto.includes('FROM usuarios'))
        return String(valores[0]).toLowerCase() === bd.usuario.nombre.toLowerCase() ? [bd.usuario] : []
      if (texto.startsWith('INSERT INTO sesiones')) bd.sesiones.push(valores[0])
      if (texto.includes('FROM sesiones s')) return bd.sesiones.includes(valores[0]) ? [bd.usuario] : []
      if (texto.startsWith('DELETE FROM sesiones WHERE token_hash'))
        bd.sesiones = bd.sesiones.filter((s) => s !== valores[0])
      return []
    }),
  },
}))

const { cifrarClave, claveCorrecta } = await import('../src/lib/claves.js')
const { app } = await import('../src/app.js')

const CLAVE = 'una-clave-de-prueba'
bd.usuario.clave_hash = await cifrarClave(CLAVE)

const entrar = (usuario: unknown, clave: unknown) => request(app).post('/api/sesion').send({ usuario, clave })

beforeEach(() => {
  bd.intentos = []
  bd.sesiones = []
})

describe('La contraseña guardada', () => {
  it('no contiene la contraseña, y cada vez sale distinta (por la sal)', async () => {
    const otro = await cifrarClave(CLAVE)
    expect(bd.usuario.clave_hash).not.toContain(CLAVE)
    expect(otro).not.toBe(bd.usuario.clave_hash)
  })

  it('solo acepta la contraseña exacta', async () => {
    expect(await claveCorrecta(CLAVE, bd.usuario.clave_hash)).toBe(true)
    expect(await claveCorrecta(`${CLAVE} `, bd.usuario.clave_hash)).toBe(false)
    expect(await claveCorrecta(CLAVE, 'hash-roto')).toBe(false)
  })
})

describe('Entrar y salir', () => {
  it('con los datos correctos crea una cookie que JavaScript no puede leer', async () => {
    const res = await entrar('maikel', CLAVE)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ usuario: 'Maikel' })
    const cookie = res.headers['set-cookie'][0]
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Strict')
  })

  it('en la base de datos se guarda el hash del token, no el token', async () => {
    const res = await entrar('maikel', CLAVE)
    const token = res.headers['set-cookie'][0].match(/sesion=([0-9a-f]+)/)?.[1] ?? ''
    expect(bd.sesiones).toEqual([createHash('sha256').update(token).digest('hex')])
  })

  it('recuerda quién ha entrado, y al salir la sesión deja de valer', async () => {
    const res = await entrar('maikel', CLAVE)
    const cookie = res.headers['set-cookie'][0].split(';')[0]
    const ver = () => request(app).get('/api/sesion').set('Cookie', cookie)
    expect((await ver()).body).toEqual({ usuario: 'Maikel' })
    expect((await request(app).delete('/api/sesion').set('Cookie', cookie)).status).toBe(204)
    expect((await ver()).body).toEqual({ usuario: null })
  })

  it('sin cookie no hay nadie dentro', async () => {
    const res = await request(app).get('/api/sesion')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ usuario: null })
  })
})

describe('Datos incorrectos', () => {
  it('da el mismo error si falla el usuario que si falla la contraseña', async () => {
    const malaClave = await entrar('maikel', 'otra-clave-cualquiera')
    const malUsuario = await entrar('nadie', CLAVE)
    expect(malaClave.status).toBe(401)
    expect(malUsuario.status).toBe(401)
    expect(malUsuario.body).toEqual(malaClave.body)
    expect(malaClave.headers['set-cookie']).toBeUndefined()
  })

  it.each([
    ['sin usuario', undefined, CLAVE],
    ['usuario vacío', '  ', CLAVE],
    ['usuario demasiado largo', 'u'.repeat(31), CLAVE],
    ['sin contraseña', 'maikel', undefined],
    ['contraseña que no es texto', 'maikel', { $ne: '' }],
    ['contraseña enorme', 'maikel', 'c'.repeat(201)],
  ])('responde 400 %s', async (_nombre, usuario, clave) => {
    expect((await entrar(usuario, clave)).status).toBe(400)
    expect(bd.intentos).toHaveLength(0)
  })
})

describe('Límite de intentos', () => {
  it('después de 5 fallos bloquea, aunque la contraseña sea la buena', async () => {
    for (let i = 0; i < 5; i++) expect((await entrar('maikel', 'mala')).status).toBe(401)
    const res = await entrar('maikel', CLAVE)
    expect(res.status).toBe(429)
    expect(res.body).toEqual({ error: 'Demasiados intentos. Espera 15 minutos' })
  })

  it('con 20 peticiones a la vez se prueban 5 como mucho', async () => {
    const respuestas = await Promise.all(Array.from({ length: 20 }, () => entrar('maikel', 'mala')))
    expect(respuestas.filter((r) => r.status === 401).length).toBeLessThanOrEqual(5)
    expect(respuestas.every((r) => r.status === 401 || r.status === 429)).toBe(true)
  })

  it('entrar bien borra los fallos anteriores', async () => {
    await entrar('maikel', 'mala')
    await entrar('maikel', CLAVE)
    expect(bd.intentos).toHaveLength(0)
  })
})
