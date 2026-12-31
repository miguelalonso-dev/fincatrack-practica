// La clave de administrador se guarda en sessionStorage: se borra al cerrar la pestaña
const NOMBRE = 'fincatrack-clave'

export function leerClave(): string {
  return sessionStorage.getItem(NOMBRE) ?? ''
}

export function guardarClave(clave: string) {
  sessionStorage.setItem(NOMBRE, clave)
}

export function borrarClave() {
  sessionStorage.removeItem(NOMBRE)
}
