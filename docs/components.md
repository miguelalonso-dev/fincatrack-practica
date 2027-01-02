# Componentes

## Qué pide el punto 6

- Componentes **reutilizables** y **tipados** con TypeScript.
- **Composición**: componentes que se montan unos dentro de otros.
- Listas, tarjetas, formularios y modales.

## Dos tipos de componentes

| Tipo | Dónde | Qué hacen | Ejemplos |
|---|---|---|---|
| **Páginas** | `src/pages/` | Leen los datos del Context (`useTrabajos`) y deciden qué pasa al guardar o navegar | `InicioPage`, `NuevoTrabajoPage`, `EditarTrabajoPage`, `EntrarPage`, `NotFoundPage` |
| **Componentes** | `src/components/` | Reciben todo por **props** y solo pintan y avisan. Se pueden reutilizar | `ListaTrabajos`, `TarjetaTrabajo`, `FormularioTrabajo`, `ModalConfirmacion` |

`Layout` (menú) y `ResumenGastos` también están en `components/`, pero no reciben props: el `Layout` es el marco de todas las páginas y el resumen lee el Context porque siempre muestra todos los trabajos.

## Cómo se componen

```
Layout                      ← título + menú + <Outlet />
└── InicioPage
    ├── FiltrosTrabajos     ← variedad, tipo y parcela
    ├── ResumenGastos       ← total y una caja por variedad
    ├── ResumenMes          ← trabajos de cada tipo, horas y gasto de un mes
    ├── GraficoGastos       ← gasto por mes
    └── ListaTrabajos       ← ordena y controla el modal
        ├── TarjetaTrabajo  ← una por trabajo (.map)
        └── ModalConfirmacion
```

`NuevoTrabajoPage` y `EditarTrabajoPage` usan el **mismo** `FormularioTrabajo`: vacío para apuntar y relleno para editar.

## Los componentes y sus props

### `TarjetaTrabajo`

Pinta un trabajo: tipo, fecha, parcela, variedad, descripción y gasto, con los botones Editar y Eliminar.

| Prop | Tipo | Para qué |
|---|---|---|
| `trabajo` | `Trabajo` | El trabajo que se pinta |
| `puedeEditar` | `boolean` | Si se ven los botones Editar y Eliminar (solo con sesión) |
| `onEditar` | `(trabajo: Trabajo) => void` | Avisa de que se ha pulsado Editar |
| `onEliminar` | `(trabajo: Trabajo) => void` | Avisa de que se ha pulsado Eliminar |

No tiene estado: solo pinta y avisa. **No borra nada**; quien decide es la lista.

Antes este código estaba dentro del `.map()` de `ListaTrabajos` (27 líneas). Al separarlo, la lista queda más corta y la tarjeta se puede usar en otro sitio (por ejemplo, una página de búsqueda o de filtros).

### `ListaTrabajos`

| Prop | Tipo | Para qué |
|---|---|---|
| `trabajos` | `Trabajo[]` | Los trabajos que se muestran |
| `puedeEditar` | `boolean` | Se lo pasa a cada tarjeta |
| `onEliminar` | `(id: string) => void` | Borra el trabajo cuando se confirma en el modal |
| `onEditar` | `(trabajo: Trabajo) => void` | Va a la página de editar |

- Ordena por fecha (más reciente primero) con `useMemo`.
- Guarda en `aEliminar` el trabajo que se quiere borrar y abre el modal.
- Si no hay trabajos, muestra "Todavía no hay trabajos apuntados".
- Recibe la lista por props: le podría pasar una lista filtrada sin cambiar nada dentro.

### `FormularioTrabajo`

| Prop | Tipo | Para qué |
|---|---|---|
| `trabajoEditando` | `Trabajo \| null` | `null` = apuntar (vacío); un trabajo = editar (relleno) |
| `onAgregar` | `(trabajo: NuevoTrabajo) => void` | Guarda un trabajo nuevo |
| `onActualizar` | `(trabajo: Trabajo) => void` | Guarda los cambios de uno existente |
| `onCancelar` | `() => void` | Sale sin guardar (solo al editar) |

Validación y mensajes: ver [forms.md](forms.md).

### `ModalConfirmacion`

| Prop | Tipo | Para qué |
|---|---|---|
| `abierto` | `boolean` | Si se ve o no |
| `titulo` | `string` | Título del modal |
| `mensaje` | `string` | Texto con lo que va a pasar |
| `textoConfirmar` | `string` (opcional) | Texto del botón; por defecto "Eliminar" |
| `onConfirmar` | `() => void` | Al pulsar el botón rojo |
| `onCancelar` | `() => void` | Al pulsar Cancelar, Escape o fuera de la caja |

No sabe nada de trabajos: se podría reutilizar para confirmar cualquier cosa cambiando el texto.

### `ResumenMes`

| Prop | Tipo | Para qué |
|---|---|---|
| `trabajos` | `Trabajo[]` | Los trabajos ya filtrados: si filtro por una parcela, el resumen es de esa parcela |

- Saca de las fechas los meses que tienen trabajos y enseña el más reciente. Se puede elegir otro.
- Con `useMemo` cuenta los trabajos de cada tipo y suma las horas y el gasto.

### `RutaPrivada`

No tiene props. Envuelve las páginas de apuntar y editar: si no hay sesión, lleva a `/entrar`. Es solo comodidad, porque quien protege los datos es el servidor.

### `ResumenGastos` y `Layout`

- `ResumenGastos`: lee los trabajos con `useTrabajos()` y calcula con `useMemo` el total, el número de trabajos y el gasto de cada variedad.
- `Layout`: título, menú con `NavLink` y `<Outlet />` donde se pinta cada página. Ver [routing.md](routing.md).

## Por qué así

- **Props tipadas** con `interface Props`: TypeScript avisa si me olvido una prop o le paso un tipo que no es.
- **Los componentes avisan, las páginas deciden**: la tarjeta dice "han pulsado Eliminar" y la lista abre el modal; el formulario dice "guardar" y la página decide a dónde ir. Así cada componente hace una sola cosa.
- **`key` en el componente que se repite**: en el `.map()` la `key={trabajo.id}` va en `<TarjetaTrabajo />`.

## Fuentes

- Tu primer componente: https://es.react.dev/learn/your-first-component
- Pasar props: https://es.react.dev/learn/passing-props-to-a-component
- Renderizar listas y `key`: https://es.react.dev/learn/rendering-lists
- Pensar en React (dividir la interfaz en componentes): https://es.react.dev/learn/thinking-in-react
- React con TypeScript (tipar props): https://es.react.dev/learn/typescript