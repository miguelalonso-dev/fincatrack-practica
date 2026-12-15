# Hooks de React en FincaTrack

Un **hook** es una función especial de React que empieza por `use` y permite a los componentes tener estado, ejecutar efectos o recordar valores entre pintados.

**Regla de los hooks:** solo se pueden llamar en el nivel superior de un componente o de otro hook. Nunca dentro de un `if`, un bucle o después de un `return`, porque React necesita que se ejecuten siempre en el mismo orden. ESLint lo comprueba con el plugin `react-hooks`.

## Resumen

| Hook | Qué hace | Dónde lo uso |
|---|---|---|
| `useState` | Guarda un dato que puede cambiar y vuelve a pintar el componente al cambiarlo | Trabajo en edición (`App`), campos del formulario, trabajo a eliminar (`ListaTrabajos`) |
| `useEffect` | Ejecuta código después de pintar, cuando cambian sus dependencias | Guardar en `localStorage` (`useLocalStorage`), tecla Escape (`ModalConfirmacion`) |
| `useMemo` | Recuerda el **resultado** de un cálculo | Totales (`ResumenGastos`), lista ordenada (`ListaTrabajos`) |
| `useCallback` | Recuerda una **función** | Funciones de `App` y `cerrarModal` (`ListaTrabajos`) |
| `useLocalStorage` | **Custom hook** propio: como `useState`, pero guardado en el navegador | Lista de trabajos (`App`) |

## useState

Guarda un valor que cambia. Devuelve el valor actual y una función para cambiarlo. Al llamar a esa función, React vuelve a pintar el componente.

```tsx
const [editando, setEditando] = useState<Trabajo | null>(null)
```

- `editando` empieza en `null` (no se está editando nada).
- Al pulsar **Editar**, `setEditando(trabajo)` guarda el trabajo y el formulario pasa a modo edición.

**Inicialización perezosa:** si el valor inicial cuesta calcularlo, se pasa una función. React solo la ejecuta la primera vez:

```tsx
useState<T>(() => JSON.parse(localStorage.getItem(clave) ?? 'null'))
```

**Actualización funcional:** cuando el valor nuevo depende del anterior, se pasa una función que recibe el valor más reciente:

```tsx
setTrabajos((anteriores) => [trabajo, ...anteriores])
```

## useEffect

Ejecuta un **efecto secundario** (algo fuera de React: guardar en el navegador, escuchar el teclado, llamar a una API…) después de pintar. El array del final son las **dependencias**: el efecto se repite cuando alguna cambia.

```tsx
useEffect(() => {
  localStorage.setItem(clave, JSON.stringify(valor))
}, [clave, valor])
```

**Función de limpieza:** si el efecto devuelve una función, React la ejecuta antes de repetir el efecto o al desmontar el componente. La uso en el modal para dejar de escuchar el teclado:

```tsx
useEffect(() => {
  if (!abierto) return
  function alPulsarTecla(e: KeyboardEvent) {
    if (e.key === 'Escape') onCancelar()
  }
  window.addEventListener('keydown', alPulsarTecla)
  return () => window.removeEventListener('keydown', alPulsarTecla)
}, [abierto, onCancelar])
```

**Cuándo NO usarlo:** para rellenar el formulario al editar no uso `useEffect`. Siguiendo la documentación de React ("Quizás no necesites un Efecto"), el formulario recibe una `key` y se crea de nuevo con los datos del trabajo.

## useMemo

Recuerda el **resultado** de un cálculo y solo lo repite si cambian sus dependencias.

```tsx
const totales = useMemo(() => {
  let total = 0, hass = 0, bacon = 0
  for (const t of trabajos) {
    total += t.gasto
    if (t.variedad === 'Hass') hass += t.gasto
    if (t.variedad === 'Bacon') bacon += t.gasto
  }
  return { total, hass, bacon }
}, [trabajos])
```

Además de memorizar, calcula los tres totales en **un solo recorrido** de la lista (antes eran tres). En `ListaTrabajos` lo uso para no reordenar la lista en cada pintado:

```tsx
const ordenados = useMemo(
  () => [...trabajos].sort((a, b) => b.fecha.localeCompare(a.fecha)),
  [trabajos],
)
```

## useCallback

Recuerda una **función** para que sea la misma entre pintados. Sin él, cada pintado crea funciones nuevas y, para React, una función nueva es una prop distinta.

```tsx
const eliminarTrabajo = useCallback(
  (id: number) => {
    setTrabajos((anteriores) => anteriores.filter((t) => t.id !== id))
  },
  [setTrabajos],
)
```

Gracias a la **actualización funcional**, la función no depende de `trabajos` y no se vuelve a crear cada vez que cambia la lista.

En `ListaTrabajos`, `cerrarModal` usa `useCallback` porque el modal la pone como dependencia de su `useEffect`. Si cambiara en cada pintado, el efecto se repetiría sin necesidad.

**useMemo vs useCallback:** `useMemo` recuerda un **valor**; `useCallback` recuerda una **función**.

**Nota:** en una app pequeña la mejora de rendimiento no se nota. Su utilidad real aparece en listas grandes, cálculos pesados o componentes memorizados con `React.memo`.

## Custom hook: useLocalStorage

Archivo: `client/src/hooks/useLocalStorage.ts`

Un **custom hook** es una función propia, que empieza por `use` y usa otros hooks dentro. Sirve para reutilizar lógica.

```ts
export function useLocalStorage<T>(clave: string, valorInicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const guardado = localStorage.getItem(clave)
      return guardado ? (JSON.parse(guardado) as T) : valorInicial
    } catch {
      return valorInicial
    }
  })

  useEffect(() => {
    localStorage.setItem(clave, JSON.stringify(valor))
  }, [clave, valor])

  return [valor, setValor] as const
}
```

- **`<T>` (genérico):** sirve para guardar cualquier tipo de dato.
- **Lectura inicial:** lee `localStorage` una sola vez. Si lo guardado está roto, el `try/catch` evita que la app se rompa.
- **Guardado:** el `useEffect` guarda cada vez que cambia el valor.
- **Devuelve lo mismo que `useState`:** se usa igual.

**Uso en `App.tsx`** (sustituye unas 12 líneas):

```tsx
const [trabajos, setTrabajos] = useLocalStorage<Trabajo[]>('fincatrack-trabajos', trabajosPrueba)
```

## Fuentes

- `useState`: https://es.react.dev/reference/react/useState
- `useEffect`: https://es.react.dev/reference/react/useEffect
- `useMemo`: https://es.react.dev/reference/react/useMemo
- `useCallback`: https://es.react.dev/reference/react/useCallback
- Custom hooks: https://es.react.dev/learn/reusing-logic-with-custom-hooks
- Quizás no necesites un Efecto: https://es.react.dev/learn/you-might-not-need-an-effect