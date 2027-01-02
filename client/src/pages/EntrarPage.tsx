import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useSesion } from '../hooks/useSesion'

function EntrarPage() {
  const { usuario, entrar } = useSesion()
  const location = useLocation()
  // La página a la que iba antes de pedirle la contraseña
  const desde = (location.state as { desde?: string } | null)?.desde ?? '/'

  const [nombre, setNombre] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!nombre.trim() || !clave) {
      setError('Escribe tu usuario y tu contraseña')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      await entrar(nombre.trim(), clave)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido entrar')
      setClave('')
      setEnviando(false)
    }
  }

  // Si ya ha entrado, aquí no hay nada que hacer
  if (usuario) return <Navigate to={desde} replace />

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto grid max-w-sm gap-3 rounded-lg bg-white p-4 shadow">
      <h2 className="text-lg font-semibold text-green-800">Iniciar sesión</h2>
      <p className="text-sm text-gray-600">Solo hace falta para apuntar, editar o borrar trabajos.</p>
      <label>
        Usuario
        <input
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="w-full rounded border border-gray-300 p-2"
        />
      </label>
      <label>
        Contraseña
        <input
          type="password"
          autoComplete="current-password"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className="w-full rounded border border-gray-300 p-2"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-green-700 p-2 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}

export default EntrarPage
