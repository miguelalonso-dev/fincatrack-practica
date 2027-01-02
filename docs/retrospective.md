# Retrospectiva final de FincaTrack

FincaTrack es la versión digital de la libreta de la finca: una app fullstack para apuntar los trabajos de una finca (aguacates Hass y Bacon, naranjos y limonero) con su gasto. En este documento repaso cómo ha ido el proyecto.

## Qué he construido

- **Frontend** con React 19, TypeScript y Tailwind: CRUD de trabajos, rutas con React Router, Context, custom hooks, formulario con validación, tarifas por tipo, filtros, gráfico de gasto por mes y diseño adaptado al móvil.
- **Base de datos** PostgreSQL en Neon, con tres tablas relacionadas (`parcelas`, `tipos_trabajo` y `trabajos`) y las del inicio de sesión, restricciones y consultas con JOIN y GROUP BY.
- **API REST** con Express 5 y TypeScript, separada en routes, controllers y services, con consultas parametrizadas y validación.
- **116 pruebas automáticas** con Vitest y Supertest, y pruebas manuales del CRUD en Vercel.
- **Despliegue** en Vercel con dos proyectos: la app y la API.
- **Documentación** en `docs/` y un README con los enlaces y cómo ejecutarlo.

## Qué ha ido bien

- **Trabajar paso a paso.** Hacer un cambio pequeño, comprobarlo y hacer commit me ha permitido entender cada parte y saber explicarla.
- **El tablero de Trello.** Ver lo pendiente, lo que estaba haciendo y lo terminado me ha ayudado a no perderme. Dividir Done por partes lo hizo más claro.
- **Conventional Commits.** El historial se entiende solo: feat, fix, docs, chore, refactor y test.
- **El Context.** Cuando cambié localStorage por la API, los componentes no tuvieron que cambiar, porque seguían leyendo el mismo contexto.
- **Las capas.** Separar el backend hizo cada archivo más corto y me permitió probar la API sin tocar la base de datos.
- **Comprobar con números.** En cada cambio probé el CRUD mirando que el total cuadrara (264 € → 276 € → 282 € → 264 €).

## Qué me ha costado

- **El despliegue en Vercel.** El servidor necesitaba `export default app` y los imports con `.js`, y con TypeScript 7 Vercel no encontraba los tipos de Node. Lo resolví bajando a TypeScript 5.9.
- **La seguridad de la contraseña.** Una vez se vio la cadena de conexión en una captura. La cambié con Reset password en Neon y actualicé el `.env`. Desde entonces nunca enseño el `.env` ni la ventana Connect.
- **La terminal.** Varias veces ejecuté comandos en la carpeta equivocada o abrí el archivo que no era. Aprendí a mirar siempre la ruta de la terminal y la de arriba de VS Code.
- **Pegar código largo.** A veces el pegado se cortaba o se iba a otro archivo. Lo soluciono con Ctrl + Z y revisando el final del archivo.

## Qué he aprendido

- Cómo se conectan todas las piezas de una app real: React → fetch → Express → PostgreSQL, y todo desplegado.
- SQL de verdad: claves primarias y foráneas, CHECK, JOIN, GROUP BY y consultas parametrizadas contra la inyección SQL.
- Que hay que validar en el servidor aunque el formulario ya valide, porque la API se puede llamar sin la web.
- Organizar un backend por capas y probarlo con mocks.
- Que los secretos van en variables de entorno y nunca en GitHub.

## Qué haría distinto

- Separar el backend por capas desde el principio, en vez de reorganizarlo al final.
- Escribir las pruebas a la vez que las rutas, no después.
- Guardar las tarifas en la base de datos desde el principio (ahora están en el localStorage de cada navegador).

## Próximos pasos

- Usar en la web las tarifas de la base de datos: la tabla `tipos_trabajo` y la ruta `/api/tipos` ya existen.
- Probar los services contra una base de datos de pruebas (una rama de Neon).
- Pruebas de los componentes de React con React Testing Library.
- Que varias fincas o empresas tengan sus propios datos.
- Usar Drizzle ORM si el proyecto crece.