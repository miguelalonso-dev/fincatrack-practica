import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import ResumenGastos from '../components/ResumenGastos'
import ListaTrabajos from '../components/ListaTrabajos'
import FiltrosTrabajos from '../components/FiltrosTrabajos'
import ResumenMes from '../components/ResumenMes'
import GraficoGastos from '../components/GraficoGastos'
import type { FiltroTipo, FiltroVariedad, Trabajo } from '../types'
import { useSesion } from '../hooks/useSesion'
import { useTrabajos } from '../hooks/useTrabajos'

function InicioPage() {
  const { usuario } = useSesion()
  const { trabajos, parcelas, cargando, error, eliminarTrabajo } = useTrabajos()
  const navigate = useNavigate()
  const location = useLocation()

  // Mensaje que manda la página anterior al guardar (por ejemplo "Trabajo guardado")
  const [mensaje, setMensaje] = useState<string | null>(
    (location.state as { mensaje?: string } | null)?.mensaje ?? null,
  )

  // Filtros elegidos (al principio, todo)
  const [variedad, setVariedad] = useState<FiltroVariedad>('Todas')
  const [tipo, setTipo] = useState<FiltroTipo>('Todos')
  const [parcela, setParcela] = useState('') // '' = todas

  // Los trabajos que cumplen los filtros. useMemo: solo se recalcula si cambia algo
  const filtrados = useMemo(
    () =>
      trabajos.filter(
        (t) =>
          (variedad === 'Todas' || t.variedad === variedad) &&
          (tipo === 'Todos' || t.tipo === tipo) &&
          (parcela === '' || t.parcela === parcela),
      ),
    [trabajos, variedad, tipo, parcela],
  )

  // El mensaje se quita solo a los 3 segundos
  useEffect(() => {
    if (!mensaje) return
    // Lo borramos del historial para que no vuelva a salir si recargo la página
    navigate('/', { replace: true, state: null })
    const temporizador = setTimeout(() => setMensaje(null), 3000)
    return () => clearTimeout(temporizador)
  }, [mensaje, navigate])

  // Para editar, vamos a la página de edición con el id en la URL
  const editarTrabajo = useCallback(
    (trabajo: Trabajo) => navigate(`/editar/${trabajo.id}`),
    [navigate],
  )

  // Vuelve a enseñar todos los trabajos
  function quitarFiltros() {
    setVariedad('Todas')
    setTipo('Todos')
    setParcela('')
  }

  return (
    <>
      {mensaje && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-300 bg-green-100 p-3 font-semibold text-green-800"
        >
          ✓ {mensaje}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-100 p-3 font-semibold text-red-800">
          {error}
        </p>
      )}
      <FiltrosTrabajos
        variedad={variedad}
        tipo={tipo}
        parcela={parcela}
        parcelas={parcelas}
        onVariedad={setVariedad}
        onTipo={setTipo}
        onParcela={setParcela}
      />
      <ResumenGastos trabajos={filtrados} />
      <ResumenMes trabajos={filtrados} />
      <GraficoGastos trabajos={filtrados} />
      {cargando ? (
        <p className="text-gray-500">Cargando trabajos…</p>
      ) : filtrados.length === 0 && trabajos.length > 0 ? (
        <p className="rounded-lg bg-white p-4 text-gray-600 shadow">
          No hay trabajos con estos filtros.{' '}
          <button type="button" onClick={quitarFiltros} className="font-semibold text-green-700 underline">
            Quitar filtros
          </button>
        </p>
      ) : (
        <ListaTrabajos
          trabajos={filtrados}
          puedeEditar={usuario !== null}
          onEliminar={eliminarTrabajo}
          onEditar={editarTrabajo}
        />
      )}
    </>
  )
}

export default InicioPage