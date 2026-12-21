import { neon } from '@neondatabase/serverless'

// La cadena de conexión viene del archivo .env (nunca se escribe en el código)
const url = process.env.DATABASE_URL

// Si falta, el servidor no arranca y avisa con un mensaje claro
if (!url) {
  throw new Error('Falta DATABASE_URL en el archivo .env')
}

// sql: la función con la que haremos todas las consultas a Neon
export const sql = neon(url)