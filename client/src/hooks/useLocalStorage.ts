import { useEffect, useState } from 'react'

// Custom hook: funciona como useState, pero guarda el valor en localStorage
export function useLocalStorage<T>(clave: string, valorInicial: T) {
  // Al arrancar: lee lo guardado; si no hay nada (o está roto), usa el valor inicial
  const [valor, setValor] = useState<T>(() => {
    try {
      const guardado = localStorage.getItem(clave)
      return guardado ? (JSON.parse(guardado) as T) : valorInicial
    } catch {
      return valorInicial
    }
  })

  // Cada vez que cambia el valor, lo guarda en el navegador
  useEffect(() => {
    localStorage.setItem(clave, JSON.stringify(valor))
  }, [clave, valor])

  return [valor, setValor] as const
}