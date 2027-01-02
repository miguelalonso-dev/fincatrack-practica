# FincaTrack 🥑

Aplicación web para registrar los trabajos de una finca: los aguacates Hass y Bacon, los 2 naranjos y el limonero. Apunta qué se ha hecho, cuándo, en qué parcela y cuánto ha costado. Es la versión digital de la libreta donde se apuntan hoy los trabajos de la finca en la que trabajo.

Proyecto de la **Práctica 5 (fullstack)** del Grado Superior · CEAC.

## 🔗 Enlaces

- **Aplicación desplegada:** <https://fincatrack-practica.vercel.app>
- **API desplegada:** <https://fincatrack-practica-api.vercel.app/api/trabajos>
- **Tablero de Trello:** <https://trello.com/b/FrGrPIAL>
- **Repositorio:** <https://github.com/miguelalonso-dev/fincatrack-practica>

## 📌 Estado del proyecto

| Parte | Contenido | Estado |
| --- | --- | --- |
| **Propuesta** (puntos 1–3) | Investigación Agile, idea del proyecto y tablero de Trello | ✅ Hecha |
| **Frontend** (puntos 4–10) | React + TypeScript + Tailwind: CRUD de trabajos, rutas, Context, hooks, validación, filtros y gráfico | ✅ Hecho |
| **Base de datos** | PostgreSQL en Neon: esquema, datos de ejemplo, consultas y documentación | ✅ Hecha |
| **Backend** (puntos 11–15) | API REST con Express + TypeScript conectada a Neon, separada en routes, controllers y services, y desplegada en Vercel | ✅ Hecho |
| **Pruebas** | 116 pruebas automáticas de la API (Vitest + Supertest) y pruebas manuales en Vercel | ✅ Hechas |
| **ORM** | Investigación de Drizzle ORM | ✅ Hecha |
| **Retrospectiva** | Qué ha ido bien, qué ha costado y qué haría distinto | ✅ Hecha |
| **Versión 2** | Los 2 naranjos y el limonero de la finca: base de datos, API, app y pruebas | ✅ Hecha |
| **Propuesta completa** | Inicio de sesión, tabla de parcelas con su filtro y resumen del mes | 🚧 En la rama `propuesta` |

## ✨ Funcionalidades (v2: aguacates Hass y Bacon, naranjos y limonero)

- Apuntar trabajos: fecha, parcela, variedad, tipo de trabajo, descripción, horas, precio por hora y gasto.
- Variedades: aguacate Hass, aguacate Bacon, naranjo y limonero.
- Tarifas por hora de cada tipo de trabajo; el gasto se calcula solo (horas × precio).
- Lista de trabajos ordenada por fecha, con un icono y un color para cada tipo.
- Editar y eliminar trabajos (con confirmación).
- Inicio de sesión: ver los trabajos es público, pero para apuntar, editar o borrar hay que entrar con usuario y contraseña.
- Filtros por variedad, por tipo de trabajo y por parcela (bancal).
- Resumen de gastos (el total y una caja por variedad) y gráfico de gasto por mes.
- Resumen del mes: cuántos trabajos hay de cada tipo, las horas y el gasto.
- Diseño adaptado a móvil y ordenador.
- Los trabajos se guardan en una base de datos **PostgreSQL** (Neon) a través de la API.

## 🛠️ Tecnologías

- **Frontend:** React, TypeScript, Tailwind CSS v4, React Router y Vite.
- **Backend:** Node.js, Express 5 y TypeScript (tsx).
- **Base de datos:** PostgreSQL en Neon, con el driver `@neondatabase/serverless`.
- **Calidad:** ESLint, TypeScript en modo estricto y pruebas con Vitest y Supertest.
- **Organización:** Trello (metodología Kanban) y Git con Conventional Commits.
- **Despliegue:** Vercel (un proyecto para el frontend y otro para la API).

## 🔌 API

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/salud` | Comprueba que el servidor responde |
| GET | `/api/tipos` | Lista los tipos de trabajo con su tarifa |
| GET | `/api/parcelas` | Lista las parcelas con su número de trabajos |
| GET | `/api/sesion` | Dice quién ha iniciado sesión |
| POST | `/api/sesion` | Inicia sesión |
| DELETE | `/api/sesion` | Cierra la sesión |
| GET | `/api/trabajos` | Lista los trabajos con el nombre de su tipo y de su parcela (JOIN) |
| POST | `/api/trabajos` | Crea un trabajo (con sesión) |
| PUT | `/api/trabajos/:id` | Edita un trabajo (con sesión) |
| DELETE | `/api/trabajos/:id` | Borra un trabajo (con sesión) |

Todas las consultas que reciben datos del usuario son **parametrizadas** (`$1`, `$2`…), y el servidor valida los datos antes de guardarlos.

El servidor está organizado **por capas**: las *routes* dicen qué URL va a cada función, los *controllers* validan los datos y responden con su código, y los *services* hacen las consultas SQL. Toda la API está explicada en [docs/api.md](docs/api.md).

## ▶️ Cómo ejecutarlo en local

Necesitas tener instalado **Node.js** y una base de datos PostgreSQL (por ejemplo, en Neon).

### 1. Base de datos

En el SQL Editor de Neon, ejecuta `sql/schema.sql` y después `sql/seed.sql`.

### 2. Servidor

Crea el archivo `server/.env` con la cadena de conexión (este archivo **no** se sube a GitHub):

```env
DATABASE_URL=postgresql://usuario:contraseña@servidor/basededatos?sslmode=require
```

Instala las librerías, crea tu usuario y arranca el servidor:

```bash
cd server
npm install
npm run crear-usuario
npm run dev
```

El servidor queda en `http://localhost:3000`.

### 3. Frontend

En otra terminal:

```bash
cd client
npm install
npm run dev
```

Abre `http://localhost:5173`. Vite reenvía las peticiones a `/api` al servidor del puerto 3000.

### 4. Pruebas

```bash
cd server
npm test
```

Ejecuta las 116 pruebas de la API. No necesitan la base de datos: el service se sustituye por un *mock*. Más detalles en [docs/testing.md](docs/testing.md).

## 🚀 Despliegue

La aplicación está desplegada en **Vercel** con dos proyectos del mismo repositorio:

| Proyecto | Carpeta | Qué hace |
| --- | --- | --- |
| `fincatrack-practica` | `client` | El frontend. Su `vercel.json` reenvía `/api` a la API y el resto de rutas a `index.html` (React Router) |
| `fincatrack-practica-api` | `server` | La API de Express, con la variable de entorno `DATABASE_URL` |

Cada `git push` a la rama `main` vuelve a desplegar los dos proyectos.

## 📁 Estructura

```text
fincatrack-practica/
├── client/   ← frontend (React + TypeScript + Tailwind)
├── docs/     ← documentación del proyecto
├── server/   ← backend (Express + TypeScript)
│   ├── src/routes/        ← qué URL va a cada función
│   ├── src/controllers/   ← validan y responden
│   ├── src/services/      ← las consultas SQL
│   ├── src/middleware/    ← comprueban la sesión y el origen
│   ├── scripts/           ← crear usuarios
│   └── tests/             ← pruebas automáticas
└── sql/      ← base de datos: esquema, datos y consultas
```

## 📚 Documentación

- [Idea del proyecto](docs/idea.md)
- [Propuesta: qué prometí y dónde está](docs/propuesta.md)
- [Metodologías: Agile, Scrum y Kanban](docs/agile.md)
- [Hooks de React](docs/hooks.md)
- [Context API](docs/context.md)
- [Rutas con React Router](docs/routing.md)
- [Formularios: validación y mensajes](docs/forms.md)
- [Componentes](docs/components.md)
- [Gestión del proyecto: Trello y Git](docs/project-management.md)
- [Diseño y arquitectura](docs/design.md)
- [Diseño de la interfaz: colores, animaciones, filtros y gráfico](docs/design-ui.md)
- [Arquitectura de datos: tablas y relaciones](docs/arquitectura-datos.md)
- [Análisis SQL: consultas y resultados](docs/analisis-sql.md)
- [Seguridad de la base de datos](docs/seguridad-db.md)
- [Seguridad de la API](docs/seguridad-api.md)
- [API y arquitectura por capas](docs/api.md)
- [Pruebas](docs/testing.md)
- [Investigación de Drizzle ORM](docs/drizzle.md)
- [Retrospectiva final](docs/retrospective.md)
- [Versión 2: naranjos y limonero](docs/v2-plan.md)

## 👤 Autor

**Miguel Ángel Alonso Mingorance** · [@miguelalonso-dev](https://github.com/miguelalonso-dev)