import { describe, it, expect, vi, beforeEach } from 'vitest'

// Pruebas de los services: se sustituye la conexión con Neon (db.ts) por una falsa
// y se comprueba qué consulta SQL se manda y con qué datos.
// Lo más importante: los datos del usuario NUNCA van dentro del texto SQL (inyección SQL).
vi.mock('../src/lib/db.js', () => ({
  sql: { query: vi.fn() },
}))

const { sql } = await import('../src/lib/db.js')
const servicio = await import('../src/services/trabajosService.js')
const { obtenerTipos } = await import('../src/services/tiposService.js')
const { buscarOCrearParcela, obtenerParcelas } = await import('../src/services/parcelasService.js')

const query = vi.mocked(sql.query)

const datos = {
  fecha: '2026-12-23',
  parcela: "P4'; DROP TABLE trabajos; --",
  variedad: 'Hass',
  tipo: 'Riego',
  descripcion: 'Riego',
  horas: 2,
  precioHora: 6,
  gasto: 12,
}
const ID = '3de87b15-c5f7-4b62-9670-761ad1002e50'

beforeEach(() => {
  query.mockReset()
})

// El texto SQL de la llamada número n (empieza en 0)
const textoSql = (n: number) => String(query.mock.calls[n][0])
const parametros = (n: number) => query.mock.calls[n][1]

describe('tiposService', () => {
  it('obtenerTipos hace un SELECT ordenado por nombre', async () => {
    query.mockResolvedValue([{ nombre: 'Poda' }] as never)
    const tipos = await obtenerTipos()
    expect(tipos).toEqual([{ nombre: 'Poda' }])
    expect(textoSql(0)).toContain('FROM tipos_trabajo')
    expect(textoSql(0)).toContain('ORDER BY nombre')
  })
})

describe('parcelasService', () => {
  it('obtenerParcelas usa LEFT JOIN para contar también las que no tienen trabajos', async () => {
    query.mockResolvedValue([{ nombre: 'Parcela 1', trabajos: 0 }] as never)
    expect(await obtenerParcelas()).toEqual([{ nombre: 'Parcela 1', trabajos: 0 }])
    expect(textoSql(0)).toContain('LEFT JOIN trabajos')
  })

  it('buscarOCrearParcela manda el nombre como parámetro y devuelve su id', async () => {
    query.mockResolvedValue([{ id: 'id-parcela' }] as never)
    expect(await buscarOCrearParcela('Parcela 1')).toBe('id-parcela')
    expect(textoSql(0)).toContain('ON CONFLICT (LOWER(nombre))')
    expect(parametros(0)).toEqual(['Parcela 1'])
  })
})

describe('trabajosService: consultas parametrizadas', () => {
  it('obtenerTrabajos usa el JOIN y ordena por fecha', async () => {
    query.mockResolvedValue([] as never)
    await servicio.obtenerTrabajos()
    expect(textoSql(0)).toContain('INNER JOIN tipos_trabajo')
    expect(textoSql(0)).toContain('ORDER BY t.fecha DESC')
  })

  it('buscarTipoId manda el nombre como parámetro $1', async () => {
    query.mockResolvedValue([{ id: 'id-poda' }] as never)
    const id = await servicio.buscarTipoId("Poda' OR '1'='1")
    expect(id).toBe('id-poda')
    expect(textoSql(0)).toContain('WHERE nombre = $1')
    expect(textoSql(0)).not.toContain("OR '1'='1")
    expect(parametros(0)).toEqual(["Poda' OR '1'='1"])
  })

  it('buscarTipoId devuelve null si el tipo no existe', async () => {
    query.mockResolvedValue([] as never)
    expect(await servicio.buscarTipoId('Inventado')).toBeNull()
  })

  it('crearTrabajo manda los 8 datos como parámetros, fuera del texto SQL', async () => {
    // 1.ª consulta: la parcela. 2.ª: guardar el trabajo. 3.ª: leerlo completo
    query
      .mockResolvedValueOnce([{ id: 'id-parcela' }] as never)
      .mockResolvedValueOnce([{ id: ID }] as never)
      .mockResolvedValueOnce([{ id: ID, ...datos }] as never)
    const trabajo = await servicio.crearTrabajo(datos, 'id-riego')
    expect(trabajo).toEqual({ id: ID, ...datos })
    expect(textoSql(1)).toContain('VALUES ($1, $2, $3, $4, $5, $6, $7, $8)')
    expect(textoSql(0) + textoSql(1)).not.toContain('DROP TABLE')
    expect(parametros(0)).toEqual(["P4'; DROP TABLE trabajos; --"])
    expect(parametros(1)).toEqual(['2026-12-23', 'id-parcela', 'Hass', 'Riego', 2, 6, 12, 'id-riego'])
  })

  it('actualizarTrabajo usa WHERE id = $9 y devuelve el trabajo editado', async () => {
    // 1.ª consulta: la parcela. 2.ª: guardar el trabajo. 3.ª: leerlo completo
    query
      .mockResolvedValueOnce([{ id: 'id-parcela' }] as never)
      .mockResolvedValueOnce([{ id: ID }] as never)
      .mockResolvedValueOnce([{ id: ID, ...datos }] as never)
    const trabajo = await servicio.actualizarTrabajo(ID, datos, 'id-riego')
    expect(trabajo).toEqual({ id: ID, ...datos })
    expect(textoSql(1)).toContain('WHERE id = $9')
    expect(textoSql(0) + textoSql(1)).not.toContain('DROP TABLE')
    expect(parametros(1)?.[8]).toBe(ID)
  })

  it('actualizarTrabajo devuelve undefined si el trabajo no existe', async () => {
    query.mockResolvedValueOnce([{ id: 'id-parcela' }] as never).mockResolvedValueOnce([] as never)
    expect(await servicio.actualizarTrabajo(ID, datos, 'id-riego')).toBeUndefined()
    expect(query).toHaveBeenCalledTimes(2)
  })

  it('borrarTrabajo usa WHERE id = $1 y devuelve true si existía', async () => {
    query.mockResolvedValue([{ id: ID }] as never)
    expect(await servicio.borrarTrabajo(ID)).toBe(true)
    expect(textoSql(0)).toContain('DELETE FROM trabajos WHERE id = $1')
    expect(parametros(0)).toEqual([ID])
  })

  it('borrarTrabajo devuelve false si no existía', async () => {
    query.mockResolvedValue([] as never)
    expect(await servicio.borrarTrabajo(ID)).toBe(false)
  })

  it('ninguna consulta borra o cambia sin WHERE', async () => {
    query.mockResolvedValue([{ id: ID }] as never)
    await servicio.actualizarTrabajo(ID, datos, 'id-riego')
    await servicio.borrarTrabajo(ID)
    for (const [texto] of query.mock.calls) {
      const sqlTexto = String(texto)
      if (/^\s*(UPDATE|DELETE)/i.test(sqlTexto)) expect(sqlTexto).toContain('WHERE')
    }
  })
})