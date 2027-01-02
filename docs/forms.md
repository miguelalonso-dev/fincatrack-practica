# Formularios: validación y mensajes

## Qué pide el punto 10

- Formularios **controlados**.
- **Validación** de los datos.
- Mensajes de **error** y de **confirmación**.

En FincaTrack el formulario es `src/components/FormularioTrabajo.tsx`. Se usa en dos páginas:

| Página | Para qué | Título del formulario |
|---|---|---|
| `NuevoTrabajoPage` (`/nuevo`) | Apuntar un trabajo | "Apuntar trabajo" |
| `EditarTrabajoPage` (`/editar/:id`) | Corregir un trabajo | "Editar trabajo" |

## Formulario controlado

Cada campo tiene su propio estado con `useState`. El `value` del input sale del estado y `onChange` lo actualiza:

```tsx
const [parcela, setParcela] = useState(trabajoEditando?.parcela ?? '')

<input value={parcela} onChange={(e) => setParcela(e.target.value)} />
```

Así React siempre sabe lo que hay escrito. Al editar, los estados empiezan con los datos del trabajo; al crear, vacíos.

## Validación

### Por qué no uso la del navegador

Antes usaba `required` y el navegador mostraba su globo "Completa este campo": solo salía en el primer campo, en el idioma del navegador y con su estilo. Ahora el formulario lleva `noValidate` y la validación la hago yo.

### Reglas

| Campo | Regla | Mensaje |
|---|---|---|
| Fecha | Obligatoria | "Indica la fecha del trabajo" |
| Parcela | Obligatoria (no valen solo espacios). Sugiere las que ya existen y deja escribir una nueva | "Indica la parcela" |
| Variedad | Hay que elegir una | "Elige la variedad" |
| Tipo de trabajo | Hay que elegir uno | "Elige el tipo de trabajo" |
| Gasto | Número, 0 o más | "Indica el gasto (0 o más)" |
| Descripción | Opcional | — |

### Cómo funciona

1. Al pulsar Guardar, `handleSubmit` llama a `validar()`.
2. `validar()` revisa cada campo y devuelve un objeto con los errores, por ejemplo `{ parcela: 'Indica la parcela' }`.
3. Los errores se guardan en el estado `errores` y se pintan **todos a la vez** debajo de cada campo, en rojo y con el borde rojo.
4. Si hay algún error, **no se guarda**.

```tsx
const nuevos = validar()
setErrores(nuevos)
if (Object.keys(nuevos).length > 0 || !variedad || !tipo) return
```

El `|| !variedad || !tipo` es para TypeScript: `validar()` ya lo comprueba, pero TypeScript no lo sabe. Con esto queda seguro de que variedad y tipo tienen un valor válido.

### Tipo de los errores

```tsx
type Errores = Partial<Record<'fecha' | 'parcela' | 'variedad' | 'tipo' | 'gasto', string>>
```

- `Record` crea un objeto con esas claves y un texto en cada una.
- `Partial` hace que todas sean opcionales: normalmente no habrá error en todos los campos.

### "Selecciona…" en los desplegables

Antes variedad y tipo empezaban en "Hass" y "Riego". Si se te olvidaba cambiarlos, el trabajo se guardaba mal (me pasó apuntando una recolección de Bacon). Ahora empiezan en `''` con la opción "Selecciona…" y es obligatorio elegir:

```tsx
const [variedad, setVariedad] = useState<Variedad | ''>(trabajoEditando?.variedad ?? '')

<option value="">Selecciona…</option>
```

Al editar, salen ya elegidos con los datos del trabajo.

## Mensajes de confirmación

Después de guardar, el formulario lleva al inicio. Para avisar de que ha ido bien, la página **manda un mensaje** al navegar, dentro de `state`:

```tsx
// NuevoTrabajoPage
navigate('/', { state: { mensaje: 'Trabajo guardado' } })

// EditarTrabajoPage
navigate('/', { state: { mensaje: 'Cambios guardados' } })
```

`InicioPage` lo lee con `useLocation()` y lo muestra en una caja