# Propuesta: qué prometí y dónde está

La idea de la que partí: pasar a una app la libreta de una finca de Molvízar donde apuntamos los riegos, los abonados, las podas y los tratamientos.

## Comprobación punto por punto

| Lo que dice la propuesta | Cómo está hecho | Dónde |
| --- | --- | --- |
| Apuntar cada trabajo y verlos todos | Formulario y lista ordenada por fecha | `FormularioTrabajo.tsx`, `ListaTrabajos.tsx` |
| Filtrar por tipo, por variedad o por bancal | Tres filtros que se pueden combinar | `FiltrosTrabajos.tsx` |
| Ver un resumen del mes (cuántos riegos llevo) | Trabajos de cada tipo, horas y gasto del mes elegido | `ResumenMes.tsx` |
| Cualquiera puede verlo, pero para cambiar algo hay que iniciar sesión | Leer es público; el servidor exige sesión para escribir | `exigirSesion.ts` |
| Contraseña cifrada | Hash con scrypt y sal: no se puede deshacer | `lib/claves.ts` |
| Límite de intentos | 5 cada 15 minutos | `sesionService.ts` |
| Validar los datos antes de guardarlos | En el formulario, en el servidor y en la base de datos | `trabajosController.ts`, `schema.sql` |
| Tablas `parcelas` y `trabajos` (cada parcela tiene sus trabajos) | Relación uno a muchos con `parcela_id` | `schema.sql` |
| React, TypeScript y Tailwind; Express; PostgreSQL | Igual | `client/` y `server/` |
| Publicarla en Vercel y organizar las tareas en Trello | Igual | Enlaces en el [README](../README.md) |

## Lo que he añadido a la propuesta

- **Una tabla `tipos_trabajo`.** La propuesta hablaba de dos tablas. Los tipos (riego, poda…) están en la suya para escribir su nombre y su tarifa una sola vez.
- **Los gastos.** Eran para más adelante y ya están: horas, precio por hora y gasto de cada trabajo.
- **Más de un usuario.** También era para más adelante. Ya se puede crear uno para mi compañero con `npm run crear-usuario`.

## Versiones

| Versión | Contenido |
| --- | --- |
| Primera | Aguacates Hass y Bacon |
| Segunda | 2 naranjos y 1 limonero |
| Tercera | 10 mangos (y las 5 palmeras, que adelanto) |
| Cuarta | Mantenimiento de fuera: segar, hierbas, barrer, la piscina y el patio |
