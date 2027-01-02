# FincaTrack 🥑 — Idea del proyecto

## Resumen

FincaTrack es una aplicación web para llevar el registro de los trabajos de una finca de aguacates: qué se ha hecho, cuándo, en qué parcela y cuánto ha costado. Es la versión digital de la libreta donde se apuntan hoy los trabajos de la finca en la que trabajo.

## Origen de la idea

Trabajo en una finca de aguacates en Molvízar (Granada) con 50 árboles Hass y 50 Bacon. Llevo más de 9 años trabajando en el campo, así que conozco bien cómo funciona todo: los trabajos que se hacen, cuándo y, más o menos, lo que cuesta cada cosa. Hasta ahora cada trabajo se apunta en una libreta con su fecha, la parcela y lo que se gasta. Me inspiré en la idea de las **microapps**: una aplicación pequeña que resuelve un problema concreto y real.

## Problema que resuelve

Con la libreta:

- No se sabe cuánto se lleva gastado sin sumar todo a mano.
- No se pueden ver los gastos separados por variedad (Hass y Bacon).
- Cuesta encontrar un trabajo concreto o verlos ordenados por fecha.
- Si alguien se equivoca al apuntar algo, hay que tachar.

FincaTrack resuelve esto: el trabajo se apunta una vez y la app lo ordena, lo suma y deja corregirlo o borrarlo.

## Usuario objetivo

- **Principal:** el dueño de la finca, que quiere saber qué trabajos se hacen y cuánto se gasta (y más adelante cuánto se gana), y otros pequeños agricultores o fincas familiares que hoy lo llevan en papel.
- **Secundario:** los trabajadores de la finca (como yo), que apuntan los trabajos para que el dueño los vea.

## Funcionalidades principales (MVP)

La versión 1 se centra solo en los **aguacates (Hass y Bacon)**:

- Apuntar un trabajo: fecha, parcela, variedad, tipo de trabajo, descripción y gasto.
- Ver la lista de trabajos ordenada por fecha (el más reciente primero).
- Editar un trabajo si alguien se ha equivocado.
- Eliminar un trabajo, con confirmación para no borrarlo por error.
- Resumen de gastos: total, número de trabajos y gasto por variedad.
- Validación del formulario con mensajes de error y de confirmación.
- Navegación entre páginas y página 404.
- Guardado de datos en el navegador (`localStorage`) y, en la segunda parte del proyecto, en un backend con API REST.

## Funcionalidades opcionales

- Filtrar trabajos por variedad, tipo de trabajo o parcela. **(Hecho)**
- Buscar trabajos por texto.
- Campo de **horas trabajadas** para calcular el gasto automáticamente (horas × precio por hora).
- Gráfico de gastos por mes.
- Exportar los trabajos a CSV o Excel.
- Modo oscuro.

## Mejoras futuras (hoja de ruta)

| Versión | Contenido |
|---|---|
| **v1 (MVP)** | Solo aguacates: Hass y Bacon |
| **v2** | Naranjos y limonero |
| **v3** | Mangos |
| **Última** | Palmeras y mantenimiento de la finca: siega, malas hierbas, barrer y limpieza |

Otras mejoras:

- Que cada trabajo diga qué usuario lo apuntó. El inicio de sesión ya está hecho.
- Registro de cosechas (kilos recogidos y ventas) para calcular el beneficio, no solo el gasto.
- Recordatorios de riego, abonado y tratamientos.
- Versión instalable en el móvil (PWA) para apuntar los trabajos desde la propia finca.

## Tecnologías

- **Frontend:** React + TypeScript + Tailwind CSS (con Vite).
- **Backend (segunda parte):** Node.js + Express con API REST.
- **Organización:** Trello.
- **Despliegue:** Vercel.

## Repositorio

- GitHub: https://github.com/miguelalonso-dev/fincatrack-practica
- Trello: https://trello.com/b/FrGrPIAL