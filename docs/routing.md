# Rutas con React Router

## Qué es y por qué lo uso

FincaTrack es una SPA (Single Page Application): solo hay un `index.html` y React cambia lo que se ve. Para tener varias páginas (inicio, apuntar trabajo, editar, 404) uso **React Router**, que muestra un componente u otro según la URL **sin recargar la página**.

No hay que confundirlo con las rutas del backend: las de React Router devuelven una **página**; las de Express (segunda parte) devolverán **datos en JSON**, por ejemplo `GET /api/v1/trabajos`.

## Instalación

```bash
cd client
npm install react-router
```

- Versión: **React Router 8.5.4**.
- En la versión 8 el paquete se llama solo `react-router` (`react-router-dom` ya no existe).
- Uso el **modo declarativo**, el más sencillo: las rutas se escriben como componentes (`<Routes>` y `<Route>`). Los modos Data y Framework son para apps más grandes.

## Rutas de la app

| URL | Página | Qué muestra |
|---|---|---|
| `/` | `InicioPage` | Resumen de gastos y lista de trabajos |
| `/nuevo` | `NuevoTrabajoPage` | Formulario vacío para apuntar un trabajo |
| `/editar/:id` | `EditarTrabajoPage` | Formulario relleno con el trabajo de ese `id` |
| `/entrar` | `EntrarPage` | Inicio de sesión |
| `*` (cualquier otra) | `NotFoundPage` | Página 404 |

Todas van dentro de `Layout`, que tiene el título y el menú.

`/nuevo` y `/editar/:id` van además dentro de `RutaPrivada`: si no hay sesión, lleva a `/entrar` y recuerda a qué página ibas para volver después.

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/main.tsx` | Envuelve la app con `<BrowserRouter>` |
| `src/App.tsx` | Define las rutas con `<Routes>` y `<Route>` |
| `src/components/Layout.tsx` | Título, menú con `NavLink` y `<Outlet />` |
| `src/pages/InicioPage.tsx` | Resumen + lista; el botón Editar navega a `/editar/:id` |
| `src/pages/NuevoTrabajoPage.tsx` | Formulario vacío; al guardar vuelve a `/` |
| `src/pages/EditarTrabajoPage.tsx` | Lee el `id` de la URL, busca el trabajo y muestra el formulario |
| `src/pages/NotFoundPage.tsx` | 404 con enlace para volver al inicio |

## Cómo está montado

### 1. `BrowserRouter` en `main.tsx`

```tsx
<StrictMode>
  <BrowserRouter>
    <TrabajosProvider>
      <App />
    </TrabajosProvider>
  </BrowserRouter>
</StrictMode>
```

`BrowserRouter` escucha la barra de direcciones (usa la History API del navegador). Va lo más arriba posible para que toda la app pueda usar rutas. Por eso funciona el botón **atrás** del navegador.

### 2. Las rutas en `App.tsx`

```tsx
<Routes>
  <Route element={<Layout />}>
    <Route index element={<InicioPage />} />
    <Route path="nuevo" element={<NuevoTrabajoPage />} />
    <Route path="editar/:id" element={<EditarTrabajoPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
</Routes>
```

- **Ruta de layout:** la primera `<Route>` no tiene `path`, solo `element`. Todas las de dentro se pintan dentro del `Layout`.
- **`index`:** la ruta por defecto, es decir `/`.
- **`:id`:** parte variable de la URL. En `/editar/1797376054066` el `id` es `1797376054066`.
- **`*`:** cualquier URL que no coincida con las anteriores → 404.

`App.tsx` ha pasado de 58 líneas a 21: ya no tiene estado ni lógica, solo dice qué página va en cada URL.

### 3. `Layout`, `Outlet` y `NavLink`

- **`<Outlet />`** es el hueco donde se pinta la página de la ruta actual. El título y el menú se quedan fijos.
- **`NavLink`** es un enlace que sabe si está activo. Le paso una función a `className` que recibe `isActive` y devuelve el estilo verde relleno para la página actual.
- **`end`** en el enlace de `/`: sin él, "Trabajos" saldría activo en todas las páginas, porque todas las URLs empiezan por `/`.

### 4. Navegar: `Link` y `useNavigate`

- **`<Link to="/">`**: enlace que navega sin recargar (lo uso en la 404 y en "Ese trabajo no existe").
- **`useNavigate()`**: para navegar desde el código, por ejemplo al pulsar Editar o después de guardar.

### 5. Editar con el `id` en la URL: `useParams`

```tsx
const { id } = useParams()
const trabajo = trabajos.find((t) => String(t.id) === id)
```

- `useParams` lee el `:id` de la URL. Siempre llega como **texto**.
- El `id` del trabajo es un **número**, por eso uso `String(t.id)` para comparar.
- Si no existe (URL escrita a mano o trabajo borrado), muestro "Ese trabajo no existe" con un enlace al inicio. Este `if` va después de los hooks, para cumplir la regla de los hooks.

Antes de usar rutas, para editar guardaba el trabajo en un estado `editando` y subía la página con `scrollTo`. Ahora el trabajo que se edita va en la URL, así que ese estado ya no hace falta.

## Flujo de ejemplo: editar un trabajo

1. En la lista pulso **Editar** → `navigate('/editar/1797…')`.
2. `EditarTrabajoPage` lee el `id` con `useParams` y busca el trabajo.
3. El formulario sale relleno con el título "Editar trabajo".
4. Pulso **Guardar cambios** → `actualizarTrabajo` (Context) → `navigate('/')`.
5. Vuelvo al inicio y la lista ya sale corregida.

## Pruebas

| # | Prueba | Resultado esperado | OK |
|---|---|---|---|
| 1 | Abrir `/` | Menú con "Trabajos" activo, resumen y lista | ✅ |
| 2 | Clic en "Nuevo trabajo" | URL `/nuevo`, formulario