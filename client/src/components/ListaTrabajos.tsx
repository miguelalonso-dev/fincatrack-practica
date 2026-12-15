import type { Trabajo } from '../types'
import { euros } from '../utils/formato'

// Lo que recibe el componente desde fuera (props)
interface Props {
    trabajos: Trabajo[]
    onEliminar: (id: number) => void
    onEditar: (trabajo: Trabajo) => void
}

function ListaTrabajos({ trabajos, onEliminar, onEditar }: Props) {
    // Si no hay trabajos, mostramos un aviso
    if (trabajos.length === 0) {
        return <p className="text-gray-500">Todavía no hay trabajos apuntados.</p>
    }
    // Copia ordenada por fecha: la más reciente primero
    const ordenados = [...trabajos].sort((a, b) => b.fecha.localeCompare(a.fecha))
    return (
        <ul className="space-y-3">
            {ordenados.map((trabajo) => (
                <li key={trabajo.id} className="rounded-lg bg-white p-4 shadow">
                    <div className="flex items-center justify-between">
                        <span className="font-semibold text-green-800">{trabajo.tipo}</span>
                        <span className="text-sm text-gray-500">{trabajo.fecha}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                        {trabajo.parcela} · {trabajo.variedad}
                    </p>
                    <p className="mt-1">{trabajo.descripcion}</p>
                    <div className="mt-2 flex items-center justify-between">
                        <div className="flex gap-3">
                            <button
                                onClick={() => onEditar(trabajo)}
                                className="text-sm text-blue-600 hover:underline"
                            >
                                Editar
                            </button>
                            <button
                                onClick={() => {
                                    if (confirm('¿Seguro que quieres eliminar este trabajo?')) {
                                        onEliminar(trabajo.id)
                                    }
                                }}
                                className="text-sm text-red-600 hover:underline"
                            >
                                Eliminar
                            </button>
                        </div>
                        <span className="font-semibold">{euros(trabajo.gasto)}</span>
                    </div>
                </li>
            ))}
        </ul>
    )
}

export default ListaTrabajos