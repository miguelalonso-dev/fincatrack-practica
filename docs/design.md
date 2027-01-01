# Diseño y arquitectura

> Este es el diseño de la primera parte, cuando los datos se guardaban en el navegador.
> Ahora están en PostgreSQL y se piden a la API. El estado actual está en [api.md](api.md),
> [arquitectura-datos.md](arquitectura-datos.md) y [v2-plan.md](v2-plan.md).

Cómo está pensada FincaTrack por dentro: las capas, dónde viven los datos, cómo se mueven y cómo será la API del backend.

## Arquitectura general

FincaTrack es una aplicación **fullstack** que se hace en dos partes:

| Parte | Tecnología | Estado |
|---|---|---|
| **Frontend** (`client/`) | React + TypeScript + Tailwind, con Vite | Hecho (primera parte) |
| **Backend** (`server/`) | Node.js + Express, API REST | Segunda parte |

Ahora mismo los datos se guardan en el navegador (`localStorage`). En la segunda parte, el frontend pedirá y mandará los datos a la API, que será la única fuente de verdad.

```mermaid
flowchart LR
  U[Usuario] --> F[Frontend React]
  F -->|ahora| LS[(localStorage)]
  F -.->|segunda parte: fetch| API[API Express /api/v1]
  API -.-> DB[(Datos del servidor)]
```

## Capas del frontend

| Capa | Carpeta | Qué hace |
|---|---|---|
| Entrada | `main.tsx` | Monta la app con `BrowserRouter` y `TrabajosProvider` |
| Rutas | `App.tsx` | Qué página va en cada URL |
| Páginas | `pages/` | Leen los datos del Context y deciden qué pasa al guardar o navegar |
| Componentes | `components/` | Reciben props, pintan y avisan (lista, tarjeta, formulario, modal, resumen, layout) |
| Estado global | `context/` | `TrabajosContext` y `TrabajosProvider`: los trabajos y las funciones para cambiarlos |
| Hooks | `hooks/` | `useLocalStorage` (guardar en el navegador) y `useTrabajos` (leer el Context) |
| Tipos | `types/` | `Trabajo`, `Variedad`, `TipoTrabajo` |
| Utilidades | `utils/` | `euros()` para dar formato al dinero |
| Datos / API | `api/` | Datos de prueba; en la segunda parte, el cliente de la API (`client.ts`) |

## Dónde vive cada estado

| Estado | Dónde | Por qué |
|---|---|---|
| Lista de trabajos | `TrabajosProvider` (Context) | Lo usan varias páginas y componentes |
| Trabajo que se edita | En la URL (`/editar/:id`) | Se puede recargar o compartir; no hace falta un estado |
| Campos y errores del formulario | `FormularioTrabajo` | Solo le importan al formulario |
| Trabajo que se va a borrar | `ListaTrabajos` (`aEliminar`) | Solo lo usa la lista para abrir el modal |
| Mensaje "Trabajo guardado" | `InicioPage`, llega por el `state` de la navegación | Solo se enseña en el inicio |

La regla que sigo: el estado va **lo más abajo posible**, y solo sube al Context si lo necesitan varios sitios.

## Modelo de datos

```ts
type Variedad = 'Hass' | 'Bacon'
type TipoTrabajo = 'Riego' | 'Abonado' | 'Poda' | 'Tratamiento' | 'Recolección' | 'Otro'

interface Trabajo {
  id: number
  fecha: string        // "2026-12-16"
  parcela: string      // "Parcela 1"
  variedad: Variedad
  tipo: TipoTrabajo
  descripcion: string  // opcional (puede ir vacía)
  gasto: number        // en euros
}
```

## Flujo de datos

Ejemplo: apuntar un trabajo nuevo.

```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as FormularioTrabajo
  participant P as NuevoTrabajoPage
  participant C as TrabajosProvider
  participant L as localStorage
  participant I as InicioPage
  U->>F: Rellena y pulsa Guardar
  F->>F: validar()
  F->>P: onAgregar(datos)
  P->>C: agregarTrabajo(datos)
  C->>L: guarda la lista (useLocalStorage)
  P->>I: navigate('/', mensaje)
  I->>U: Lista actualizada y "Trabajo guardado"
```

Los datos **bajan** por props (de la lista a cada tarjeta) y los avisos **suben** con funciones (`onEditar`, `onEliminar`, `onAgregar`).

## Diseño de la API REST (segunda parte)

Base: `/api/v1`. Los datos van en **JSON**.

| Método | Ruta | Qué hace | Respuesta correcta | Errores |
|---|---|---|---|---|
| `GET` | `/api/v1/trabajos` | Lista todos los trabajos | `200` + lista | `500` |
| `GET` | `/api/v1/trabajos/:id` | Un trabajo | `200` + trabajo | `404` si no existe |
| `POST` | `/api/v1/trabajos` | Crea un trabajo | `201` + trabajo creado (con su id) | `400` si los datos están mal |
| `PUT` | `/api/v1/trabajos/:id` | Modifica un trabajo | `200` + trabajo modificado | `400`, `404` |
| `DELETE` | `/api/v1/trabajos/:id` | Borra un trabajo | `204` (sin contenido) | `404` |

### Códigos de estado

| Código | Significa | Cuándo |
|---|---|---|
| `200` OK | Todo bien | Leer o modificar |
| `201` Created | Creado | Al crear un trabajo |
| `204` No Content | Hecho, sin nada que devolver | Al borrar |
| `400` Bad Request | Datos incorrectos | Falta un campo o el gasto es negativo |
| `404` Not Found | No existe | Un id que no está |
| `500` Internal Server Error | Fallo del servidor | Error inesperado |

### Ejemplo: crear un trabajo

Petición:

```http
POST /api/v1/trabajos
Content-Type: application/json

{
  "fecha": "2026-12-16",
  "parcela": "Parcela 2",
  "variedad": "Bacon",
  "tipo": "Riego",
  "descripcion": "Riego de los Bacon (2 h)",
  "gasto": 20
}
```

Respuesta `201`:

```json
{
  "id": 1797376054066,
  "fecha": "2026-12-16",
  "parcela": "Parcela 2",
  "variedad": "Bacon",
  "tipo": "Riego",
  "descripcion": "Riego de los Bacon (2 h)",
  "gasto": 20
}
```

Respuesta `400` (datos mal):

```json