import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import RutaPrivada from './components/RutaPrivada'
import EntrarPage from './pages/EntrarPage'
import InicioPage from './pages/InicioPage'
import NuevoTrabajoPage from './pages/NuevoTrabajoPage'
import EditarTrabajoPage from './pages/EditarTrabajoPage'
import NotFoundPage from './pages/NotFoundPage'
import TarifasPage from './pages/TarifasPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<InicioPage />} />
        <Route path="entrar" element={<EntrarPage />} />
        {/* Para apuntar y editar hay que iniciar sesión */}
        <Route element={<RutaPrivada />}>
          <Route path="nuevo" element={<NuevoTrabajoPage />} />
          <Route path="editar/:id" element={<EditarTrabajoPage />} />
        </Route>
        <Route path="tarifas" element={<TarifasPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App