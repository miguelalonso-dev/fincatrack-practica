# Gestión del proyecto

Cómo organizo FincaTrack: el tablero de Trello para las tareas y Git/GitHub para el código.

## Tablero de Trello

- Tablero: https://trello.com/b/FrGrPIAL ("FincaTrack - Práctica paso a paso", público).
- Uso **Kanban** con 5 columnas. La explicación de Agile, Scrum y Kanban está en [agile.md](agile.md).

| Columna | Qué hay |
|---|---|
| **Backlog** | Tareas pendientes, sin detallar todavía (backend, API, Vercel, opcionales…) |
| **Todo** | Lo siguiente que voy a hacer, ya con sus subtareas |
| **In Progress** | Lo que estoy haciendo ahora (intento tener solo una tarjeta) |
| **Review** | Terminado, pendiente de que lo revise el tutor |
| **Done** | Terminado y revisado |

### Cómo trabajo con las tarjetas

1. Cada funcionalidad es una **tarjeta**, por ejemplo "Rutas con React Router y página 404".
2. Cuando la paso a **Todo**, le pongo las **subtareas** técnicas en una checklist (instalar, crear páginas, menú, 404, documentar…).
3. Antes de empezar, la muevo a **In Progress**.
4. Voy marcando las subtareas según las termino.
5. Con todas marcadas (y su documento hecho), la paso a **Done**.

Las tarjetas del Backlog no tienen subtareas: las detallo cuando las voy a hacer, porque antes pueden cambiar.

### Entregas por partes

De Scrum cojo las entregas por partes, como si fueran sprints, y la review con el tutor:

| Entrega | Puntos | Contenido |
|---|---|---|
| 1. Propuesta | 1–3 | Agile, idea del proyecto y tablero de Trello |
| 2. Frontend | 4–10 | React + TypeScript + Tailwind, rutas, Context, hooks, formularios |
| 3. Backend | 11–15 | API con Express, cliente de la API, pruebas, Vercel y retrospectiva |

## Git y GitHub

- Repositorio: https://github.com/miguelalonso-dev/fincatrack-practica
- Rama: `main`.
- El `.gitignore` deja fuera lo que no se sube: `node_modules/`, `dist/`, los `.env` y la configuración local de los editores.

### Pasos en cada cambio

```bash
git status                 # ver qué ha cambiado
git add <archivos>         # elegir qué va en el commit
git commit -m "tipo: ..."  # guardar en el historial
git push                   # subir a GitHub
```

Antes de cada commit de código compruebo que todo está bien:

```bash
npm run lint    # ESLint: 0 problemas
npm run build   # TypeScript + Vite: compila sin errores
```

### Mensajes de commit (Conventional Commits)

| Tipo | Cuándo | Ejemplo de mi historial |
|---|---|---|
| `feat` | Funcionalidad nueva | `feat: rutas con React Router, layout con menú y página 404` |
| `fix` | Arreglo de un fallo | — |
| `refactor` | Reorganizar sin cambiar lo que hace la app | `refactor: separar la tarjeta de cada trabajo en el componente TarjetaTrabajo` |
| `docs` | Solo documentación | `docs: explicar las rutas en docs/routing.md` |

Separo el código y la documentación en commits distintos: primero `feat` o `refactor` con el código y después `docs` con su documento.

Para ver el historial:

```bash
git log --oneline
```

## Documentación

Todo está en la carpeta `docs/` y enlazado desde el README:

| Documento | Punto |
|---|---|
| [idea.md](idea.md) | 2 |
| [agile.md](agile.md) | 1 |
| [project-management.md](project-management.md) | 4 |
| [design.md](design.md) | 5 |
| [components.md](components.md) | 6 |
| [hooks.md](hooks.md) | 7 |
| [context.md](context.md) | 8 |
| [routing.md](routing.md) | 9 |
| [forms.md](forms.md) | 10 |

## Fuentes

- Trello (guía): https://support.atlassian.com/trello/
- Kanban: https://www.atlassian.com/es/agile/kanban
- Git: https://git-scm.com/docs
- Conventional Commits: https://www.conventionalcommits.org/es/v1.0.0/
- `.gitignore`: https://git-scm.com/docs/gitignore