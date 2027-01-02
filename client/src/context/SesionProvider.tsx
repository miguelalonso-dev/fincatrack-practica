import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { SesionContext } from './SesionContext'
import { cerrarSesion, iniciarSesion, verSesion } from '../api/sesionApi'

// Provider: sabe quién ha entrado y lo comparte con todos los componentes
function SesionProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<string | null>(null)
  const [comprobando, setComprobando] = useState(true)

  // Al abrir la app, pregunta al servidor si hay una sesión abierta.
  // La cookie es HttpOnly: desde aquí no se puede leer, por eso hay que preguntar.
  useEffect(() => {
    let cancelado = false
    verSesion()
      .then((nombre) => {
        if (!cancelado) setUsuario(nombre)
      })
      .catch(() => {}) // si falla, se sigue sin sesión: leer es público
      .finally(() => {
        if (!cancelado) setComprobando(false)
      })
    return () => {
      cancelado = true
    }
  }, [])

  const entrar = useCallback(async (nombre: string, clave: string) => {
    setUsuario(await iniciarSesion(nombre, clave))
  }, [])

  const salir = useCallback(async () => {
    await cerrarSesion()
    setUsuario(null)
  }, [])

  const valor = useMemo(() => ({ usuario, comprobando, entrar, salir }), [usuario, comprobando, entrar, salir])

  return <SesionContext value={valor}>{children}</SesionContext>
}

export default SesionProvider
