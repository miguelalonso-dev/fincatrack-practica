import { useEffect } from 'react'

interface Props {
  abierto: boolean
  titulo: string
  mensaje: string
  textoConfirmar?: string
  onConfirmar: () => void
  onCancelar: () => void
}

// Ventana de confirmación propia (sustituye a confirm() del navegador)
function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Eliminar',
  onConfirmar,
  onCancelar,
}: Props) {
  // Mientras está abierto, la tecla Escape lo cierra
  useEffect(() => {
    if (!abierto) return

    function alPulsarTecla(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancelar()
    }

    window.addEventListener('keydown', alPulsarTecla)
    // Limpieza: quitamos el "escuchador" al cerrar el modal
    return () => window.removeEventListener('keydown', alPulsarTecla)
  }, [abierto, onCancelar])

  // Si está cerrado, no se pinta nada
  if (!abierto) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancelar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="modal-titulo" className="text-lg font-semibold text-gray-900">
          {titulo}
        </h2>
        <p className="mt-2 text-gray-600">{mensaje}</p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            className="rounded bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ModalConfirmacion