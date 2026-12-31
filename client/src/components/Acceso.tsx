import { useState } from 'react'
import type { FormEvent } from 'react'
import { borrarClave, guardarClave, leerClave } from '../api/clave'

// Pide la clave de administrador. Quien decide si es correcta es el servidor
function Acceso() {
  const [conClave, setConClave] = useState(leerClave() !== '')
  const [clave, setClave] = useState('')

  function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!clave.trim()) return
    guardarClave(clave.trim())
    setClave('')
    setConClave(true)
  }

  function salir() {
    borrarClave()
    setConClave(false)
  }

  if (conClave) {
    return (
      <button type="button" onClick={salir} className="rounded border border-green-700 px-3 py-2 text-green-800">
        Quitar clave
      </button>
    )
  }

  return (
    <form onSubmit={entrar} className="flex gap-2">
      <input
        type="password"
        aria-label="Clave de administrador"
        placeholder="Clave para editar"
        autoComplete="current-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        className="rounded border border-gray-300 p-2"
      />
      <button type="submit" className="rounded bg-green-700 px-3 py-2 font-semibold text-white">
        Usar clave
      </button>
    </form>
  )
}

export default Acceso
