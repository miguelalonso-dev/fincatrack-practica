import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

// Contraseñas: se guarda un hash, que no se puede deshacer.
// scrypt es lento a propósito: así probar millones de contraseñas cuesta mucho.
const BYTES = 64
const COSTE = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

function calcular(clave: string, sal: Buffer): Promise<Buffer> {
  return new Promise((resolver, rechazar) => {
    scrypt(clave, sal, BYTES, COSTE, (error, hash) => (error ? rechazar(error) : resolver(hash)))
  })
}

// Devuelve "sal:hash". La sal es distinta para cada usuario:
// dos personas con la misma contraseña tienen hashes distintos.
export async function cifrarClave(clave: string): Promise<string> {
  const sal = randomBytes(16)
  const hash = await calcular(clave, sal)
  return `${sal.toString('hex')}:${hash.toString('hex')}`
}

// Calcula el hash de la contraseña recibida con la misma sal y compara
export async function claveCorrecta(clave: string, guardado: string): Promise<boolean> {
  const [sal, hash] = guardado.split(':')
  const esperado = Buffer.from(hash ?? '', 'hex')
  if (!sal || esperado.length !== BYTES) return false
  // timingSafeEqual tarda siempre lo mismo: el tiempo no da pistas
  return timingSafeEqual(await calcular(clave, Buffer.from(sal, 'hex')), esperado)
}
