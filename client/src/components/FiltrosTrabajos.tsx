import type { ReactNode } from 'react'
import type { FiltroTipo, FiltroVariedad } from '../types'
import { ESTILO_TIPO, TIPOS } from '../utils/estiloTipo'

// Lo que recibe desde fuera: qué está elegido y qué hacer al cambiarlo
interface Props {
  variedad: FiltroVariedad
  tipo: FiltroTipo
  onVariedad: (variedad: FiltroVariedad) => void
  onTipo: (tipo: FiltroTipo) => void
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

// Filtros por variedad y por tipo de trabajo
function FiltrosTrabajos({ variedad, tipo, onVariedad, onTipo }: Props) {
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
    </section>
  )
}

export default FiltrosTrabajos