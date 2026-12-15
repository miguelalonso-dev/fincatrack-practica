import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <div className="rounded-lg bg-white p-8 text-center shadow">
      <h2 className="text-5xl font-bold text-green-800">404</h2>
      <p className="mt-2 text-gray-700">Esta página no existe.</p>
      <Link
        to="/"
        className="mt-4 inline-block rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800"
      >
        Volver al inicio
      </Link>
    </div>
  )
}

export default NotFoundPage