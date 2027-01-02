# Context API en FincaTrack

## ¿Qué es Context API?

Context es una herramienta de React para **compartir datos entre muchos componentes sin pasarlos por props de padre a hijo**.

Sin Context, si un componente que está muy abajo necesita un dato, hay que pasarlo por todos los componentes intermedios aunque no lo usen. Esto se llama **prop drilling**:

```
App ──props──▶ Página ──props──▶ Lista ──props──▶ Tarjeta
```

Con Context, los datos se guardan en un **Provider** y cualquier componente que esté dentro los lee directamente:

```
TrabajosProvider (los datos)
   ├── App ............ useTrabajos()
   ├── ResumenGastos .. useTrabajos()
   └── páginas ........ useTrabajos()
```

## ¿Cuándo es útil?

- Datos que usan **muchos componentes** en distintas partes de la app: usuario conectado, tema claro/oscuro, idioma, carrito de la compra… En FincaTrack, **la lista de trabajos**.
- Cuando pasar props por varios niveles hace el código difícil de leer.

**Cuándo NO usarlo:**

- Para datos que solo usa un componente o su hijo directo: basta con `useState` y props.
- No todo tiene que ir en el contexto. En FincaTrack, el **trabajo que se está editando** solo le importa a la pantalla del formulario, así que se queda como estado local en `App`.
- Cada cambio en el contexto vuelve a pintar a todos los componentes que lo usan. Para estados muy grandes o que cambian muy a menudo existen librerías específicas (Redux, Zustand…).

## Implementación

La he dividido en tres archivos para que cada uno exporte una sola cosa (lo pide la regla `react-refresh` de ESLint):

| Archivo | Qué contiene |
|---|---|
| `client/src/context/TrabajosContext.ts` | El contexto (`createContext`) y su tipo |
| `client/src/context/TrabajosProvider.tsx` | El Provider con el estado y las funciones |
| `client/src/hooks/useTrabajos.ts` | Custom hook para leer el contexto |

### 1. Crear el contexto: `createContext`

```ts
export interface TrabajosContextValor {
  trabajos: Trabajo[]
  agregarTrabajo: (nuevo: NuevoTrabajo) => void
  actualizarTrabajo: (trabajo: Trabajo) => void
  eliminarTrabajo: (id: number) => void
}

export const TrabajosContext = createContext<TrabajosContextValor | null>(null)
```

- La **interface** es el "contrato": qué datos y funciones comparte el contexto.
- El valor inicial es `null` porque, hasta que haya un Provider, no hay datos.

### 2. El Provider

```tsx
function TrabajosProvider({ children }: { children: ReactNode }) {
  const [trabajos, setTrabajos] = useLocalStorage<Trabajo[]>('fincatrack-trabajos', trabajosPrueba)

  const agregarTrabajo = useCallback((nuevo: NuevoTrabajo) => {
    const trabajo = { ...nuevo, id: Date.now() }
    setTrabajos((anteriores) => [trabajo, ...anteriores])
  }, [setTrabajos])

  // actualizarTrabajo y eliminarTrabajo, igual con useCallback

  const valor = useMemo(
    () => ({ trabajos, agregarTrabajo, actualizarTrabajo, eliminarTrabajo }),
    [trabajos, agregarTrabajo, actualizarTrabajo, eliminarTrabajo],
  )

  return <TrabajosContext value={valor}>{children}</TrabajosContext>
}
```

- Guarda la lista con el custom hook `useLocalStorage`, así que se conserva al recargar.
- `children` es todo lo que va dentro del Provider.
- En **React 19** el propio contexto hace de Provider (`<TrabajosContext value={...}>`). En versiones anteriores se escribía `<TrabajosContext.Provider value={...}>`.
- **`useMemo` y `useCallback` son importantes aquí:** si `valor` fuera un objeto nuevo en cada pintado, todos los componentes que usan el contexto se volverían a pintar aunque los datos no hubieran cambiado.

El Provider envuelve a toda la app en `main.tsx`:

```tsx
<StrictMode>
  <TrabajosProvider>
    <App />
  </TrabajosProvider>
</StrictMode>
```

### 3. Consumir el contexto: `useTrabajos`

```ts
export function useTrabajos() {
  const contexto = useContext(TrabajosContext)
  if (!contexto) {
    throw new Error('useTrabajos tiene que usarse dentro de <TrabajosProvider>')
  }
  return contexto
}
```

- `useContext` lee el valor que puso el Provider.
- Si se usa fuera del Provider, lanza un error con un mensaje claro.
- Después del `if`, TypeScript sabe que `contexto` ya no es `null`.

## Dónde se consume

| Componente | Qué usa del contexto |
|---|---|
| `App.tsx` | `trabajos`, `agregarTrabajo`, `actualizarTrabajo`, `eliminarTrabajo` |
| `ResumenGastos.tsx` | `trabajos` (ya no recibe props) |

```tsx
// ResumenGastos.tsx
const { trabajos } = useTrabajos()
```

**Decisión de diseño:** `ListaTrabajos`, `FormularioTrabajo` y `ModalConfirmacion` **no** usan el contexto; reciben los datos por **props tipadas**. Así son componentes **reutilizables** (por ejemplo, `ListaTrabajos` podría mostrar una lista filtrada). Los componentes de página leen el contexto y los de presentación reciben props.

## Preparado para el backend

Los componentes no saben de dónde salen los datos: solo llaman a `useTrabajos()`. Cuando en la segunda parte los datos vengan de la API de Express, **solo cambiará el Provider** (usará `fetch` en lugar de `localStorage`). El resto de componentes seguirá igual.

## Un segundo contexto: la sesión

`SesionContext`, `SesionProvider` y `useSesion` siguen el mismo esquema y comparten quién ha entrado (`usuario`), `entrar` y `salir`. Al abrir la app, el Provider pregunta a `GET /api/sesion`, porque la cookie es `HttpOnly` y JavaScript no puede leerla.

Va en un contexto aparte porque es otro tema: el menú necesita la sesión, pero no los trabajos.

## Fuentes

- Pasar datos en profundidad con contexto: https://es.react.dev/learn/passing-data-deeply-with-context
- `createContext`: https://es.react.dev/reference/react/createContext
- `useContext`: https://es.react.dev/reference/react/useContext
- Escalar con reducer y contexto: https://es.react.dev/learn/scaling-up-with-reducer-and-context