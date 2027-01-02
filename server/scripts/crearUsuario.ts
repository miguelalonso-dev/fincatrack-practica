// Crea un usuario o le cambia la contraseña: npm run crear-usuario
// No hay página de registro a propósito: así nadie de fuera puede darse de alta.
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { guardarUsuario } from '../src/services/sesionService.js'

// La contraseña no se ve mientras se escribe
let oculto = false
const salida = new Writable({
  write(trozo, _codificacion, listo) {
    if (!oculto) process.stdout.write(trozo)
    listo()
  },
})
const rl = createInterface({ input: process.stdin, output: salida, terminal: process.stdin.isTTY })

async function preguntarClave(texto: string) {
  process.stdout.write(texto)
  oculto = true
  const respuesta = await rl.question('')
  oculto = false
  process.stdout.write('\n')
  return respuesta
}

try {
  let nombre = ''
  while (!nombre || nombre.length > 30) nombre = (await rl.question('Nombre de usuario (30 letras como mucho): ')).trim()

  let clave = ''
  for (;;) {
    clave = await preguntarClave('Contraseña (12 caracteres o más; no se verá): ')
    if (clave.length < 12 || clave.length > 200) {
      console.log('Tiene que tener entre 12 y 200 caracteres.')
      continue
    }
    if (clave === (await preguntarClave('Repítela: '))) break
    console.log('No coinciden. Prueba otra vez.')
  }

  await guardarUsuario(nombre, clave)
  console.log(`Usuario "${nombre}" guardado.`)
} catch (error) {
  oculto = false
  // Solo el código: el mensaje completo podría llevar datos de la conexión
  console.error('No se ha podido guardar el usuario.', (error as { code?: string }).code ?? '')
  process.exitCode = 1
} finally {
  rl.close()
}
