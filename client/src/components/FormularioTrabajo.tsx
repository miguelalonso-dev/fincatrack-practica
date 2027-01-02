import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Trabajo, TipoTrabajo, Variedad } from '../types'
import { useTarifas } from '../hooks/useTarifas'
import { useTrabajos } from '../hooks/useTrabajos'

// Un trabajo nuevo todavía no tiene id (se lo ponemos al guardarlo)
export type NuevoTrabajo = Omit<Trabajo, 'id'>

// Un mensaje de error por cada campo que se valida (todos opcionales)
type Errores = Partial<
    Record<'fecha' | 'parcela' | 'variedad' | 'tipo' | 'horas' | 'precioHora' | 'gasto', string>
>

interface Props {
    // Devuelven una promesa: así el formulario sabe cuándo ha terminado de guardar
    onAgregar: (trabajo: NuevoTrabajo) => Promise<void>
    trabajoEditando: Trabajo | null
    onActualizar: (trabajo: Trabajo) => Promise<void>
    onCancelar: () => void
}

function FormularioTrabajo({ onAgregar, trabajoEditando, onActualizar, onCancelar }: Props) {
    // Las tarifas de la empresa, para rellenar el precio por hora
    const [tarifas] = useTarifas()
    // Las parcelas que ya existen, para sugerirlas al escribir
    const { parcelas } = useTrabajos()

    // Un estado para cada campo del formulario
    const [fecha, setFecha] = useState(trabajoEditando?.fecha ?? '')
    const [parcela, setParcela] = useState(trabajoEditando?.parcela ?? '')
    // '' = todavía no se ha elegido nada ("Selecciona…")
    const [variedad, setVariedad] = useState<Variedad | ''>(trabajoEditando?.variedad ?? '')
    const [tipo, setTipo] = useState<TipoTrabajo | ''>(trabajoEditando?.tipo ?? '')
    const [descripcion, setDescripcion] = useState(trabajoEditando?.descripcion ?? '')
    const [gasto, setGasto] = useState(trabajoEditando ? String(trabajoEditando.gasto) : '')
    // Horas y precio por hora: opcionales (vacío = no se usan)
    const [horas, setHoras] = useState(trabajoEditando?.horas?.toString() ?? '')
    const [precioHora, setPrecioHora] = useState(trabajoEditando?.precioHora?.toString() ?? '')
    // Mensajes de error que se ven debajo de cada campo
    const [errores, setErrores] = useState<Errores>({})
    // true mientras se espera la respuesta del servidor (bloquea el botón)
    const [guardando, setGuardando] = useState(false)

    // Si hay horas y precio por hora, el gasto se calcula solo
    const calculaGasto = horas !== '' && precioHora !== ''
    const gastoCalculado = Math.round(Number(horas) * Number(precioHora) * 100) / 100

    // Al elegir el tipo, pone su tarifa como precio por hora (si la empresa la tiene).
    // Si no la tiene, borra el precio que venía de la tarifa anterior,
    // pero respeta el que se haya escrito a mano.
    function cambiarTipo(nuevoTipo: TipoTrabajo | '') {
        const tarifaAnterior = tipo ? tarifas[tipo] : undefined // "tipo" aún es el de antes
        const tarifaNueva = nuevoTipo ? tarifas[nuevoTipo] : undefined
        setTipo(nuevoTipo)

        if (tarifaNueva !== undefined) {
            setPrecioHora(String(tarifaNueva))
        } else if (tarifaAnterior !== undefined && Number(precioHora) === tarifaAnterior) {
            setPrecioHora('')
        }
    }

    // Comprueba los campos y devuelve los errores encontrados
    function validar(): Errores {
        const nuevos: Errores = {}
        if (!fecha) nuevos.fecha = 'Indica la fecha del trabajo'
        if (!parcela.trim()) nuevos.parcela = 'Indica la parcela'
        if (!variedad) nuevos.variedad = 'Elige la variedad'
        if (!tipo) nuevos.tipo = 'Elige el tipo de trabajo'
        if (horas !== '' && Number(horas) <= 0) nuevos.horas = 'Las horas tienen que ser más de 0'
        if (horas === '' && precioHora !== '') nuevos.horas = 'Indica las horas'
        if (precioHora !== '' && Number(precioHora) < 0) nuevos.precioHora = 'El precio no puede ser negativo'
        if (precioHora === '' && horas !== '') nuevos.precioHora = 'Indica el precio por hora'
        if (!calculaGasto && (gasto === '' || Number.isNaN(Number(gasto)) || Number(gasto) < 0)) nuevos.gasto = 'Indica el gasto (0 o más)'
        return nuevos
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
            horas: horas === '' ? undefined : Number(horas),
            precioHora: precioHora === '' ? undefined : Number(precioHora),
            gasto: calculaGasto ? gastoCalculado : Number(gasto), // calculado o escrito a mano
        }

        setGuardando(true) // bloquea el botón antes de llamar al servidor
        try {
            if (trabajoEditando) {
                // Editando: mantenemos su id para sustituirlo en la lista
                await onActualizar({ ...datos, id: trabajoEditando.id })
            } else {
                // Creando: el servidor le pondrá un id nuevo
                await onAgregar(datos)
            }
        } finally {
            setGuardando(false) // vaya bien o mal, se desbloquea (para poder reintentar)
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
                    placeholder="Elige una o escribe una nueva"
                    list="parcelas"
                    maxLength={50}
                    value={parcela}
                    onChange={(e) => setParcela(e.target.value)}
                    aria-invalid={!!errores.parcela}
                    className={estiloCampo('parcela')}
                />
                <datalist id="parcelas">
                    {parcelas.map((p) => (
                        <option key={p.id} value={p.nombre} />
                    ))}
                </datalist>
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
                    <option value="Naranjo">Naranjo</option>
                    <option value="Limonero">Limonero</option>
                </select>
                {errores.variedad && <p className={estiloError}>{errores.variedad}</p>}
            </label>

            <label>
                Tipo de trabajo
                <select
                    value={tipo}
                    onChange={(e) => cambiarTipo(e.target.value as TipoTrabajo | '')}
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
                Horas
                <input
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="Ej.: 2"
                    value={horas}
                    onChange={(e) => setHoras(e.target.value)}
                    aria-invalid={!!errores.horas}
                    className={estiloCampo('horas')}
                />
                {errores.horas && <p className={estiloError}>{errores.horas}</p>}
            </label>

            <label>
                Precio por hora (€)
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Ej.: 6"
                    value={precioHora}
                    onChange={(e) => setPrecioHora(e.target.value)}
                    aria-invalid={!!errores.precioHora}
                    className={estiloCampo('precioHora')}
                />
                {errores.precioHora && <p className={estiloError}>{errores.precioHora}</p>}
            </label>

            <label>
                Gasto (€)
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={calculaGasto ? String(gastoCalculado) : gasto}
                    onChange={(e) => setGasto(e.target.value)}
                    disabled={calculaGasto}
                    aria-invalid={!!errores.gasto}
                    className={`${estiloCampo('gasto')} disabled:bg-gray-100`}
                />
                {calculaGasto && <p className="mt-1 text-sm text-gray-500">Se calcula solo: horas × precio</p>}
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
                    disabled={guardando}
                    className="flex-1 rounded bg-green-700 p-2 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {guardando ? 'Guardando…' : trabajoEditando ? 'Guardar cambios' : 'Guardar trabajo'}
                </button>
            </div>
        </form>
    )
}

export default FormularioTrabajo
