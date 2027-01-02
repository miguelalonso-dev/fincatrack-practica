import { NavLink, Outlet } from 'react-router'
import { useSesion } from '../hooks/useSesion'

// Estilo del enlace del menú: verde relleno si es la página actual
function estiloEnlace({ isActive }: { isActive: boolean }) {
  return isActive
    ? 'rounded bg-green-700 px-3 py-2 font-semibold text-white'
    : 'rounded px-3 py-2 font-semibold text-green-800 hover:bg-green-100'
}

function Layout() {
  const { usuario, comprobando, salir } = useSesion()

  return (
    <main className="min-h-screen bg-green-50 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold text-green-800">FincaTrack 🥑</h1>
        <p className="mt-2 mb-4 text-gray-600">
          Registro de trabajos de la finca: aguacates, naranjos y limonero
        </p>

        <nav className="mb-6 flex flex-wrap gap-2">
          <NavLink to="/" end className={estiloEnlace}>
            Trabajos
          </NavLink>
          <NavLink to="/nuevo" className={estiloEnlace}>
            Nuevo trabajo
          </NavLink>
          <NavLink to="/tarifas" className={estiloEnlace}>
            Tarifas
          </NavLink>
          {usuario ? (
            <button
              type="button"
              // Si no hay conexión, la sesión sigue abierta y el botón sigue aquí
              onClick={() => salir().catch(() => {})}
              className="rounded border border-green-700 px-3 py-2 text-green-800 hover:bg-green-100 sm:ml-auto"
            >
              Cerrar sesión ({usuario})
            </button>
          ) : (
            !comprobando && (
              <NavLink to="/entrar" className={(estado) => `${estiloEnlace(estado)} sm:ml-auto`}>
                Iniciar sesión
              </NavLink>
            )
          )}
        </nav>

        {/* Aquí se pinta la página de la ruta actual */}
        <Outlet />
      </div>
    </main>
  )
}

export default Layout