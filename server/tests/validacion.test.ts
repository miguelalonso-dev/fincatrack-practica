import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Pruebas de la validación del controller: todos los datos raros que pueden llegar.
// El service es falso (mock): así se ve si los datos malos llegan o no a la base de datos.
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

// Manda un POST con el trabajo válido cambiando solo lo que se indique
function enviar(cambios: Record<string, unknown>) {
  return cliente.post('/api/trabajos').send({ ...valido, ...cambios })
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(service.buscarTipoId).mockResolvedValue('id-del-riego')
  vi.mocked(service.crearTrabajo).mockImplementation(async (d) => ({ id: 'nuevo', ...d }))
})

// Datos que tienen que dar 400 y NO llegar al service
const invalidos: [string, Record<string, unknown>][] = [
  ['fecha vacía', { fecha: '' }],
  ['fecha con otro formato', { fecha: '23-12-2026' }],
  ['fecha que no existe (31 de febrero)', { fecha: '2026-02-31' }],
  ['mes 13', { fecha: '2026-13-01' }],
  ['fecha como número', { fecha: 20261223 }],
  ['parcela vacía', { parcela: '' }],
  ['parcela solo con espacios', { parcela: '    ' }],
  ['parcela de más de 50 caracteres', { parcela: 'P'.repeat(51) }],
  ['parcela como número', { parcela: 4 }],
  ['variedad en minúsculas', { variedad: 'hass' }],
  ['variedad que no existe', { variedad: 'Reed' }],
  ['sin tipo', { tipo: undefined }],
  ['tipo de más de 50 caracteres', { tipo: 'T'.repeat(51) }],
  ['descripción como número', { descripcion: 123 }],
  ['descripción de más de 500 caracteres', { descripcion: 'a'.repeat(501) }],
  ['gasto negativo', { gasto: -1 }],
  ['gasto como texto', { gasto: '12' }],
  ['gasto que no cabe en la base de datos', { gasto: 100000000 }],
  ['sin gasto', { gasto: undefined }],
  ['horas 0', { horas: 0 }],
  ['horas negativas', { horas: -2 }],
  ['horas como texto', { horas: '2' }],
  ['1000 horas (no caben en NUMERIC(5, 2))', { horas: 1000 }],
  ['precio negativo', { precioHora: -6 }],
  ['precio como texto', { precioHora: '6' }],
  ['precio que no cabe en la base de datos', { precioHora: 1000000 }],
]

describe('POST /api/trabajos: datos no válidos', () => {
  it.each(invalidos)('rechaza %s con 400', async (_nombre, cambios) => {
    const res = await enviar(cambios)
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
    expect(service.crearTrabajo).not.toHaveBeenCalled()
  })

  it('rechaza una petición sin cuerpo', async () => {
    const res = await cliente.post('/api/trabajos')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'Faltan los datos del trabajo' })
  })

  it('rechaza una lista en vez de un trabajo', async () => {
    const res = await cliente.post('/api/trabajos').send([valido])
    expect(res.status).toBe(400)
    expect(service.crearTrabajo).not.toHaveBeenCalled()
  })

  it('también valida al editar (PUT)', async () => {
    const res = await cliente
      .put('/api/trabajos/3de87b15-c5f7-4b62-9670-761ad1002e50')
      .send({ ...valido, fecha: '2026-02-30' })
    expect(res.status).toBe(400)
    expect(service.actualizarTrabajo).not.toHaveBeenCalled()
  })
})

describe('POST /api/trabajos: datos válidos en el límite', () => {
  it('acepta el 29 de febrero de un año bisiesto', async () => {
    const res = await enviar({ fecha: '2028-02-29' })
    expect(res.status).toBe(201)
  })

  it('rechaza el 29 de febrero de un año que no es bisiesto', async () => {
    const res = await enviar({ fecha: '2027-02-29' })
    expect(res.status).toBe(400)
  })

  it('acepta una parcela de 50 caracteres justos', async () => {
    const res = await enviar({ parcela: 'P'.repeat(50) })
    expect(res.status).toBe(201)
  })

  it('acepta gasto 0', async () => {
    const res = await enviar({ gasto: 0, horas: null, precioHora: null })
    expect(res.status).toBe(201)
  })

  it('acepta horas con decimales', async () => {
    const res = await enviar({ horas: 1.5, gasto: 9 })
    expect(res.status).toBe(201)
  })

  it('acepta un trabajo sin horas ni precio (gasto puesto a mano)', async () => {
    const res = await enviar({ horas: null, precioHora: null, gasto: 25 })
    expect(res.status).toBe(201)
    expect(service.crearTrabajo).toHaveBeenCalledWith(
      expect.objectContaining({ horas: null, precioHora: null, gasto: 25 }),
      'id-del-riego',
    )
  })
  
  it.each(['Naranjo', 'Limonero'])('acepta la variedad %s (v2)', async (variedad) => {
    const res = await enviar({ variedad })
    expect(res.status).toBe(201)
  })
})

describe('Limpieza de los datos antes de guardar', () => {
  it('quita los espacios de los extremos', async () => {
    await enviar({ parcela: '  Parcela 4  ', tipo: '  Riego ', descripcion: '  Riego largo  ' })
    expect(service.crearTrabajo).toHaveBeenCalledWith(
      expect.objectContaining({ parcela: 'Parcela 4', tipo: 'Riego', descripcion: 'Riego largo' }),
      'id-del-riego',
    )
  })

  it('pone la descripción vacía si no viene', async () => {
    await enviar({ descripcion: undefined })
    expect(service.crearTrabajo).toHaveBeenCalledWith(expect.objectContaining({ descripcion: '' }), 'id-del-riego')
  })

  it('ignora los campos que no son del trabajo (por ejemplo, un id o un campo inventado)', async () => {
    await enviar({ id: 'id-inventado', admin: true })
    const datos = vi.mocked(service.crearTrabajo).mock.calls[0][0]
    expect(datos).not.toHaveProperty('id')
    expect(datos).not.toHaveProperty('admin')
  })
})