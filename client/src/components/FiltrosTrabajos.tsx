import type { ReactNode } from 'react'
import type { FiltroTipo, FiltroVariedad, Parcela } from '../types'
import { ESTILO_TIPO, TIPOS } from '../utils/estiloTipo'

// Lo que recibe desde fuera: qué está elegido y qué hacer al cambiarlo
interface Props {
  variedad: FiltroVariedad
  tipo: FiltroTipo
  parcela: string // '' = todas
  parcelas: Parcela[]
  onVariedad: (variedad: FiltroVariedad) => void
  onTipo: (tipo: FiltroTipo) => void
  onParcela: (parcela: string) => void
}

const VARIEDADES: FiltroVariedad[] = ['Todas', 'Hass', 'Bacon', 'Naranjo', 'Limonero']

// Un botón con forma de "pastilla": verde relleno si está elegido
function BotonFiltro({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        activo
          ? 'border-green-700 bg-green-700 text-white'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-green-50'
      }`}
    >
      {children}
    </button>
  )
}

// Filtros por variedad, por tipo de trabajo y por parcela
function FiltrosTrabajos({ variedad, tipo, parcela, parcelas, onVariedad, onTipo, onParcela }: Props) {
  return (
    <section className="mb-6 space-y-3 rounded-lg bg-white p-4 shadow">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm font-semibold text-gray-600">Variedad</span>
        {VARIEDADES.map((v) => (
          <BotonFiltro key={v} activo={variedad === v} onClick={() => onVariedad(v)}>
            {v}
          </BotonFiltro>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm font-semibold text-gray-600">Tipo</span>
        <BotonFiltro activo={tipo === 'Todos'} onClick={() => onTipo('Todos')}>
          Todos
        </BotonFiltro>
        {TIPOS.map((t) => (
          <BotonFiltro key={t} activo={tipo === t} onClick={() => onTipo(t)}>
            <span aria-hidden="true">{ESTILO_TIPO[t].icono}</span> {t}
          </BotonFiltro>
        ))}
      </div>
      {/* Las parcelas pueden ser muchas: en una lista desplegable ocupan menos */}
      <label className="flex items-center gap-2">
        <span className="w-16 text-sm font-semibold text-gray-600">Parcela</span>
        <select
          value={parcela}
          onChange={(e) => onParcela(e.target.value)}
          className="rounded border border-gray-300 bg-white p-2 text-sm"
        >
          <option value="">Todas</option>
          {parcelas
            .filter((p) => p.trabajos > 0 || p.nombre === parcela)
            .map((p) => (
              <option key={p.id} value={p.nombre}>
                {p.nombre}
              </option>
            ))}
        </select>
      </label>
    </section>
  )
}

export default FiltrosTrabajos