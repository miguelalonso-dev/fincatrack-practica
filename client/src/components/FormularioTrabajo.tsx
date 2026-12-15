import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Trabajo, TipoTrabajo, Variedad } from '../types'

// Un trabajo nuevo todavía no tiene id (se lo ponemos al guardarlo)
export type NuevoTrabajo = Omit<Trabajo, 'id'>

interface Props {
    onAgregar: (trabajo: NuevoTrabajo) => void
    trabajoEditando: Trabajo | null
    onActualizar: (trabajo: Trabajo) => void
    onCancelar: () => void
}

function FormularioTrabajo({ onAgregar, trabajoEditando, onActualizar, onCancelar }: Props) {
    // Un estado para cada campo del formulario
    const [fecha, setFecha] = useState(trabajoEditando?.fecha ?? '')
    const [parcela, setParcela] = useState(trabajoEditando?.parcela ?? '')
    const [variedad, setVariedad] = useState<Variedad>(trabajoEditando?.variedad ?? 'Hass')
    const [tipo, setTipo] = useState<TipoTrabajo>(trabajoEditando?.tipo ?? 'Riego')
    const [descripcion, setDescripcion] = useState(trabajoEditando?.descripcion ?? '')
    const [gasto, setGasto] = useState(trabajoEditando ? String(trabajoEditando.gasto) : '')

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault() // evita que la página se recargue

        const datos = {
            fecha,
            parcela,
            variedad,
            tipo,
            descripcion,
            gasto: Number(gasto), // el input da texto; lo pasamos a número
        }

        if (trabajoEditando) {
            // Editando: mantenemos su id para sustituirlo en la lista
            onActualizar({ ...datos, id: trabajoEditando.id })
        } else {
            // Creando: App le pondrá un id nuevo
            onAgregar(datos)
        }
        // Limpiamos el formulario
        setFecha('')
        setParcela('')
        setDescripcion('')
        setGasto('')
    }

    const estiloCampo = 'w-full rounded border border-gray-300 p-2'

    return (
        <form
            onSubmit={handleSubmit}
            className="mb-6 grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2"
        >
            <h2 className="text-lg font-semibold text-green-800 sm:col-span-2">
                {trabajoEditando ? 'Editar trabajo' : 'Apuntar trabajo'}
            </h2>

            <label>
                Fecha
                <input
                    type="date"
                    required
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className={estiloCampo}
                />
            </label>

            <label>
                Parcela
                <input
                    type="text"
                    required
                    placeholder="Parcela 1"
                    value={parcela}
                    onChange={(e) => setParcela(e.target.value)}
                    className={estiloCampo}
                />
            </label>

            <label>
                Variedad
                <select
                    value={variedad}
                    onChange={(e) => setVariedad(e.target.value as Variedad)}
                    className={estiloCampo}
                >
                    <option value="Hass">Hass</option>
                    <option value="Bacon">Bacon</option>
                </select>
            </label>

            <label>
                Tipo de trabajo
                <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoTrabajo)}
                    className={estiloCampo}
                >
                    <option value="Riego">Riego</option>
                    <option value="Abonado">Abonado</option>
                    <option value="Poda">Poda</option>
                    <option value="Tratamiento">Tratamiento</option>
                    <option value="Recolección">Recolección</option>
                    <option value="Otro">Otro</option>
                </select>
            </label>

            <label className="sm:col-span-2">
                Descripción
                <input
                    type="text"
                    placeholder="Qué se ha hecho"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    className={estiloCampo}
                />
            </label>

            <label>
                Gasto (€)
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={gasto}
                    onChange={(e) => setGasto(e.target.value)}
                    className={estiloCampo}
                />
            </label>

            <div className="flex gap-2 self-end">
                {trabajoEditando && (
                    <button
                        type="button"
                        onClick={onCancelar}
                        className="flex-1 rounded border border-gray-300 p-2 hover:bg-gray-100"
                    >
                        Cancelar
                    </button>
                )}
                <button
                    type="submit"
                    className="flex-1 rounded bg-green-700 p-2 font-semibold text-white hover:bg-green-800"
                >
                    {trabajoEditando ? 'Guardar cambios' : 'Guardar trabajo'}
                </button>
            </div>
        </form>
    )
}

export default FormularioTrabajo