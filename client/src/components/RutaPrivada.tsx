import { Navigate, Outlet, useLocation } from 'react-router'
import { useSesion } from '../hooks/useSesion'

// Envuelve las páginas que necesitan sesión. Es solo comodidad:
// quien protege los datos de verdad es el servidor (exigirSesion).
function RutaPrivada() {
  const { usuario, comprobando } = useSesion()
  const { pathname } = useLocation()

  if (comprobando) return <p className="text-gray-500">Comprobando la sesión…</p>
  // Recuerda a qué página iba, para volver a ella después de entrar
  if (!usuario) return <Navigate to="/entrar" replace state={{ desde: pathname }} />
  return <Outlet />
}

export default RutaPrivada
