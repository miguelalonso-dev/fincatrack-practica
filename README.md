# FincaTrack 🥑

Aplicación web para registrar los trabajos de una finca de aguacates: qué se ha hecho, cuándo, en qué parcela y cuánto ha costado. Es la versión digital de la libreta donde se apuntan hoy los trabajos de la finca en la que trabajo.

Proyecto de la **Práctica 5 (fullstack)** del Grado Superior · CEAC.

## 🔗 Enlaces

- **Tablero de Trello:** https://trello.com/b/FrGrPIAL
- **Repositorio:** https://github.com/miguelalonso-dev/fincatrack-practica
- **Aplicación desplegada:** _(pendiente: se desplegará en Vercel)_

## 📌 Estado del proyecto

| Parte | Contenido | Estado |
|---|---|---|
| **Propuesta** (puntos 1–3) | Investigación Agile, idea del proyecto y tablero de Trello | ✅ Hecha |
| **Frontend** (puntos 4–10) | React + TypeScript + Tailwind: CRUD de trabajos, rutas, Context, hooks, validación y `localStorage` | ✅ Hecho |
| **Backend** (puntos 11–15) | API REST con Node.js + Express, despliegue y documentación final | ⏳ Pendiente |

## ✨ Funcionalidades (v1: aguacates Hass y Bacon)

- Apuntar trabajos: fecha, parcela, variedad, tipo de trabajo, descripción y gasto.
- Lista de trabajos ordenada por fecha.
- Editar y eliminar trabajos (con confirmación).
- Resumen de gastos: total, número de trabajos y gasto por variedad.
- Los datos se guardan en el navegador (`localStorage`).

## 🛠️ Tecnologías

- **Frontend:** React, TypeScript, Tailwind CSS v4 y Vite.
- **Calidad:** ESLint.
- **Organización:** Trello (metodología Kanban).
- **Backend (segunda parte):** Node.js + Express.
- **Despliegue:** Vercel.

## ▶️ Cómo ejecutarlo en local

Necesitas tener instalado **Node.js**.

```bash
cd client
npm install
npm run dev
```

Después, abre `http://localhost:5173` en el navegador.

## 📁 Estructura

```
fincatrack-practica/
├── client/   ← frontend (React + TypeScript + Tailwind)
└── docs/     ← documentación del proyecto
```

## 📚 Documentación

- [Idea del proyecto](docs/idea.md)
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

## 👤 Autor

**Miguel Ángel Alonso Mingorance** · [@miguelalonso-dev](https://github.com/miguelalonso-dev)