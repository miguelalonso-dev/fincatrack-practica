import type { Trabajo } from '../types'
import { euros } from '../utils/formato'

// Lo que recibe la tarjeta desde fuera (props)
interface Props {
  trabajo: Trabajo
  onEditar: (trabajo: Trabajo) => void
  onEliminar: (trabajo: Trabajo) => void
}

// Tarjeta de un trabajo: solo lo pinta y avisa de los clics (no tiene estado)
function TarjetaTrabajo({ trabajo, onEditar, onEliminar }: Props) {
  return (
    <li className="rounded-lg bg-white p-4 shadow">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-green-800">{trabajo.tipo}</span>
        <span className="text-sm text-gray-500">{trabajo.fecha}</span>
      </div>
      <p className="text-sm text-gray-600">
        {trabajo.parcela} · {trabajo.variedad}
      </p>
      <p className="mt-1">{trabajo.descripcion}</p>
      {trabajo.horas !== undefined && trabajo.precioHora !== undefined && (
        <p className="text-sm text-gray-600">
          {trabajo.horas} h × {euros(trabajo.precioHora)}/h
        </p>
      )}
      <div className="mt-2 flex items-center justify-between">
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
        <span className="font-semibold">{euros(trabajo.gasto)}</span>
      </div>
    </li>
  )
}

export default TarjetaTrabajo