# FincaTrack v2: naranjos y limonero

## Qué cambia

En la finca, además de los 50 aguacates Hass y los 50 Bacon, hay 2 naranjos y un limonero. Hasta ahora FincaTrack solo dejaba apuntar trabajos de aguacates, así que en la versión 2 voy a añadir estos árboles para poder llevar también sus riegos, abonados, podas y recogidas.

## Cómo está ahora

- En Neon, la columna `variedad` de la tabla `trabajos` tiene un CHECK que solo deja guardar `'Hass'` o `'Bacon'`.
- En el servidor, el controller solo acepta esas dos variedades.
- En el frontend, el tipo `Variedad` solo tiene esas dos, y el formulario, los filtros y el resumen también.

## Opciones que he valorado

| Opción                                              | Ventaja                                              | Inconveniente                                                       |
| --------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------- |
| Ampliar las variedades con `Naranjo` y `Limonero`   | Pocos cambios y no se rompe lo que ya funciona       | La columna mezcla variedades de aguacate con tipos de árbol         |
| Crear una tabla nueva de cultivos con clave foránea | Más ordenado y se puede guardar el número de árboles | Hay que cambiar la base de datos, la API, el frontend y las pruebas |

## Decisión

Para la v2 amplío las variedades con `Naranjo` y `Limonero`. La tabla de cultivos la dejo como mejora para más adelante.

## Plan

| Día          | Qué voy a hacer                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Miércoles 30 | Base de datos: cambiar el CHECK en Neon y meter trabajos de ejemplo de los naranjos y el limonero |
| Jueves 31    | Servidor: que la API acepte las nuevas variedades y actualizar las pruebas                        |
| Lunes 4      | Frontend: tipos, formulario, filtros, resumen y gráfico                                           |
| Martes 5     | Despliegue en Vercel, documentación y repaso                                                      |

## Cómo comprobaré que funciona

- Puedo crear, editar y borrar un trabajo del naranjo y otro del limonero.
- Los filtros y el resumen enseñan también los naranjos y el limonero.
- Pasan todas las pruebas, las de antes y las nuevas.
- Funciona igual en Vercel que en local.

## Rama

Trabajo en la rama `v2` para no tocar la versión entregada en `main`. Cuando esté terminada y probada, la juntaré con `main`.

## Resultado

La v2 está terminada:

- En Neon creé una rama `v2` de la base de datos para probar sin tocar la versión entregada. Allí cambié el CHECK para que admita `Naranjo` y `Limonero` y metí 3 trabajos de ejemplo. Comprobé que un `Mango` sigue dando error.
- La API acepta las nuevas variedades. Hay 2 pruebas nuevas, una para cada una, y pasaban las 85 que había entonces (ahora son 96, con las de la clave de administrador).
- En la app salen los naranjos y el limonero en el formulario, en los filtros y en el resumen, con una caja por variedad.
- Al acabar, pasé los cambios a la base de datos principal y junté la rama `v2` con `main`.