import type { Trabajo } from '../types'
import { euros } from '../utils/formato'
import { ESTILO_TIPO } from '../utils/estiloTipo'

// Lo que recibe la tarjeta desde fuera (props)
interface Props {
  trabajo: Trabajo
  puedeEditar: boolean // sin sesión no se enseñan los botones
  onEditar: (trabajo: Trabajo) => void
  onEliminar: (trabajo: Trabajo) => void
}

// Tarjeta de un trabajo: solo lo pinta y avisa de los clics (no tiene estado)
function TarjetaTrabajo({ trabajo, puedeEditar, onEditar, onEliminar }: Props) {
  // Icono y colores de su tipo (si llega un tipo antiguo que ya no existe, se usa el de "Otro")
  const estilo = ESTILO_TIPO[trabajo.tipo] ?? ESTILO_TIPO.Otro

  return (
    <li
      className={`rounded-lg border-l-4 bg-white p-4 shadow transition duration-200 motion-safe:animate-aparecer motion-safe:hover:-translate-y-0.5 hover:shadow-md ${estilo.borde}`}
    >
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${estilo.etiqueta}`}>
          <span aria-hidden="true">{estilo.icono}</span> {trabajo.tipo}
        </span>
        <span className="text-sm text-gray-500">{trabajo.fecha}</span>
      </div>
      <p className="mt-1 text-sm text-gray-600">
        {trabajo.parcela} · {trabajo.variedad}
      </p>
      <p className="mt-1">{trabajo.descripcion}</p>
      {trabajo.horas !== undefined && trabajo.precioHora !== undefined && (
        <p className="text-sm text-gray-600">
          {trabajo.horas} h × {euros(trabajo.precioHora)}/h
        </p>
      )}
      <div className="mt-2 flex items-center justify-between">
        {puedeEditar && (
          <div className="flex gap-3">
            <button
              onClick={() => onEditar(trabajo)}
              className="text-sm text-blue-600 hover:underline"
            >
              Editar
            </button>
            <button
              onClick={() => onEliminar(trabajo)}
              className="text-sm text-red-600 hover:underline"
            >
              Eliminar
            </button>
          </div>
        )}
        <span className="ml-auto font-semibold">{euros(trabajo.gasto)}</span>
      </div>
    </li>
  )
}

export default TarjetaTrabajo