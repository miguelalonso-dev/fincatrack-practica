import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Trabajo, TipoTrabajo, Variedad } from '../types'

// Un trabajo nuevo todavía no tiene id (se lo ponemos al guardarlo)
export type NuevoTrabajo = Omit<Trabajo, 'id'>

// Un mensaje de error por cada campo que se valida (todos opcionales)
type Errores = Partial<Record<'fecha' | 'parcela' | 'variedad' | 'tipo' | 'gasto', string>>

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
    // '' = todavía no se ha elegido nada ("Selecciona…")
    const [variedad, setVariedad] = useState<Variedad | ''>(trabajoEditando?.variedad ?? '')
    const [tipo, setTipo] = useState<TipoTrabajo | ''>(trabajoEditando?.tipo ?? '')
    const [descripcion, setDescripcion] = useState(trabajoEditando?.descripcion ?? '')
    const [gasto, setGasto] = useState(trabajoEditando ? String(trabajoEditando.gasto) : '')
    // Mensajes de error que se ven debajo de cada campo
    const [errores, setErrores] = useState<Errores>({})

    // Comprueba los campos y devuelve los errores encontrados
    function validar(): Errores {
        const nuevos: Errores = {}
        if (!fecha) nuevos.fecha = 'Indica la fecha del trabajo'
        if (!parcela.trim()) nuevos.parcela = 'Indica la parcela'
        if (!variedad) nuevos.variedad = 'Elige la variedad'
        if (!tipo) nuevos.tipo = 'Elige el tipo de trabajo'
        if (gasto === '' || Number.isNaN(Number(gasto)) || Number(gasto) < 0) nuevos.gasto = 'Indica el gasto (0 o más)'
        return nuevos
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault() // evita que la página se recargue

        const nuevos = validar()
        setErrores(nuevos)
        // Si hay algún error, no se guarda (la segunda parte es para TypeScript)
        if (Object.keys(nuevos).length > 0 || !variedad || !tipo) return

        const datos = {
            fecha,
            parcela: parcela.trim(),
            variedad,
            tipo,
            descripcion: descripcion.trim(),
            gasto: Number(gasto), // el input da texto; lo pasamos a número
        }

        if (trabajoEditando) {
            // Editando: mantenemos su id para sustituirlo en la lista
            onActualizar({ ...datos, id: trabajoEditando.id })
        } else {
            // Creando: el Provider le pondrá un id nuevo
            onAgregar(datos)
        }
    }

    // Borde rojo si el campo tiene error; gris si no
    function estiloCampo(campo: keyof Errores) {
        const borde = errores[campo] ? 'border-red-500' : 'border-gray-300'
        return `w-full rounded border p-2 ${borde}`
    }

    const estiloError = 'mt-1 text-sm text-red-600'

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="mb-6 grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2"
        >
            <h2 className="text-lg font-semibold text-green-800 sm:col-span-2">
                {trabajoEditando ? 'Editar trabajo' : 'Apuntar trabajo'}
            </h2>

            <label>
                Fecha
                <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    aria-invalid={!!errores.fecha}
                    className={estiloCampo('fecha')}
                />
                {errores.fecha && <p className={estiloError}>{errores.fecha}</p>}
            </label>

            <label>
                Parcela
                <input
                    type="text"
                    placeholder="Parcela 1"
                    value={parcela}
                    onChange={(e) => setParcela(e.target.value)}
                    aria-invalid={!!errores.parcela}
                    className={estiloCampo('parcela')}
                />
                {errores.parcela && <p className={estiloError}>{errores.parcela}</p>}
            </label>

            <label>
                Variedad
                <select
                    value={variedad}
                    onChange={(e) => setVariedad(e.target.value as Variedad | '')}
                    aria-invalid={!!errores.variedad}
                    className={estiloCampo('variedad')}
                >
                    <option value="">Selecciona…</option>
                    <option value="Hass">Hass</option>
                    <option value="Bacon">Bacon</option>
                </select>
                {errores.variedad && <p className={estiloError}>{errores.variedad}</p>}
            </label>

            <label>
                Tipo de trabajo
                <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoTrabajo | '')}
                    aria-invalid={!!errores.tipo}
                    className={estiloCampo('tipo')}
                >
                    <option value="">Selecciona…</option>
                    <option value="Riego">Riego</option>
                    <option value="Abonado">Abonado</option>
                    <option value="Poda">Poda</option>
                    <option value="Tratamiento">Tratamiento</option>
                    <option value="Recolección">Recolección</option>
                    <option value="Otro">Otro</option>
                </select>
                {errores.tipo && <p className={estiloError}>{errores.tipo}</p>}
            </label>

            <label className="sm:col-span-2">
                Descripción
                <input
                    type="text"
                    placeholder="Qué se ha hecho"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    className="w-full rounded border border-gray-300 p-2"
                />
            </label>

            <label>
                Gasto (€)
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={gasto}
                    onChange={(e) => setGasto(e.target.value)}
                    aria-invalid={!!errores.gasto}
                    className={estiloCampo('gasto')}
                />
                {errores.gasto && <p className={estiloError}>{errores.gasto}</p>}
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