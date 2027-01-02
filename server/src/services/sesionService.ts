import { createHash, randomBytes } from 'node:crypto'
import { cifrarClave, claveCorrecta } from '../lib/claves.js'
import { sql } from '../lib/db.js'

// Service de sesión: usuarios, sesiones e intentos de entrar

export interface Usuario {
  id: string
  nombre: string
}

export const DIAS_SESION = 7
const MAX_INTENTOS = 5

const resumir = (texto: string) => createHash('sha256').update(texto).digest('hex')

// Se usa si el usuario no existe, para tardar lo mismo y no dar pistas
let hashFalso: Promise<string> | undefined

// Resultado de entrar: la sesión nueva, o el motivo por el que no se puede
export type Entrada = { token: string; usuario: Usuario } | { fallo: 'bloqueado' | 'incorrecto' }

// Comprueba usuario y contraseña. Con más de 5 fallos en 15 minutos, bloquea.
export async function entrar(nombre: string, clave: string, ip: string): Promise<Entrada> {
  const origen = resumir(`${ip}|${nombre.toLowerCase()}`)
  await sql.query("DELETE FROM intentos_login WHERE momento < now() - interval '15 minutes'")

  // Primero se apunta y después se cuenta: así no se cuelan muchas peticiones a la vez
  const [intento] = await sql.query('INSERT INTO intentos_login (origen) VALUES ($1) RETURNING id', [origen])
  const [cuenta] = await sql.query('SELECT COUNT(*)::int AS n FROM intentos_login WHERE origen = $1', [origen])
  if (cuenta.n > MAX_INTENTOS) {
    // No se ha probado la contraseña: se quita para no alargar el bloqueo
    await sql.query('DELETE FROM intentos_login WHERE id = $1', [intento.id])
    return { fallo: 'bloqueado' }
  }

  const [fila] = await sql.query(
    'SELECT id, nombre, clave_hash FROM usuarios WHERE LOWER(nombre) = LOWER($1)',
    [nombre],
  )
  hashFalso ??= cifrarClave(randomBytes(16).toString('hex'))
  const correcta = await claveCorrecta(clave, fila?.clave_hash ?? (await hashFalso))
  if (!fila || !correcta) return { fallo: 'incorrecto' }

  await sql.query('DELETE FROM intentos_login WHERE origen = $1', [origen])
  await sql.query('DELETE FROM sesiones WHERE caduca < now()')

  // El token va al navegador; en la base de datos solo se guarda su hash
  const token = randomBytes(32).toString('hex')
  await sql.query(
    `INSERT INTO sesiones (token_hash, usuario_id, caduca)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [resumir(token), fila.id, DIAS_SESION],
  )
  return { token, usuario: { id: fila.id, nombre: fila.nombre } }
}

// De quién es una sesión (null si no existe o ha caducado)
export async function usuarioDeSesion(token: string): Promise<Usuario | null> {
  const filas = await sql.query(
    `SELECT u.id, u.nombre
     FROM sesiones s
     INNER JOIN usuarios u ON s.usuario_id = u.id
     WHERE s.token_hash = $1 AND s.caduca > now()`,
    [resumir(token)],
  )
  return filas.length > 0 ? { id: filas[0].id, nombre: filas[0].nombre } : null
}

// Cierra la sesión: aunque alguien tuviera el token, ya no vale
export async function cerrarSesion(token: string) {
  await sql.query('DELETE FROM sesiones WHERE token_hash = $1', [resumir(token)])
}

// Crea un usuario o, si ya existe, le cambia la contraseña y cierra sus sesiones
export async function guardarUsuario(nombre: string, clave: string) {
  const [fila] = await sql.query(
    `INSERT INTO usuarios (nombre, clave_hash) VALUES ($1, $2)
     ON CONFLICT (LOWER(nombre)) DO UPDATE SET clave_hash = EXCLUDED.clave_hash
     RETURNING id`,
    [nombre, await cifrarClave(clave)],
  )
  await sql.query('DELETE FROM sesiones WHERE usuario_id = $1', [fila.id])
}
