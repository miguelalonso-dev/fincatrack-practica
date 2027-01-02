# Pruebas de FincaTrack

En FincaTrack he hecho dos tipos de pruebas:

1. **Pruebas automáticas** de la API, con Vitest y Supertest: 116 pruebas en 8 archivos.
2. **Pruebas manuales** de la aplicación, en local y desplegada en Vercel.

## 1. Pruebas automáticas de la API

### Herramientas

| Herramienta | Para qué |
|---|---|
| **Vitest** | Ejecuta las pruebas y dice cuáles pasan y cuáles fallan |
| **Supertest** | Hace peticiones HTTP (GET, POST, PUT, DELETE) a la app de Express sin arrancar el servidor |

Las dos están instaladas como dependencias de desarrollo (`npm install -D`), así que no se usan en producción.

### Cómo se ejecutan

```bash
cd server
npm test
```

El script `test` de `server/package.json` ejecuta `vitest run`. Las pruebas están en `server/tests/`.

### Sin tocar la base de datos (mocks)

Las pruebas **no se conectan a Neon**. Con `vi.mock` sustituyo una pieza por otra falsa y en cada prueba decido qué devuelve:

- En las pruebas de rutas, el falso es el **service** (`trabajosService.ts` o `tiposService.ts`). Así pruebo las routes y los controllers: la validación y los códigos de respuesta.
- En las pruebas de los services, el falso es la **conexión** (`lib/db.ts`). Así veo exactamente qué consulta SQL se manda y con qué datos.

Esto es posible gracias a la **arquitectura por capas** (ver [api.md](api.md)). Son rápidas (menos de un segundo), no crean ni borran trabajos de verdad y funcionan sin internet y sin `.env`.

### Los 8 archivos

| Archivo | Pruebas | Qué comprueba |
|---|---|---|
| `api.test.ts` | 13 | El CRUD completo: 200, 201, 204, 400, 404 y 500 |
| `validacion.test.ts` | 40 | 26 tipos de datos no válidos (fechas que no existen, textos largos, números como texto, números que no caben…), casos límite (29 de febrero, 50 caracteres justos, gasto 0), la limpieza de los datos y las variedades de la v2 (naranjo y limonero) |
| `seguridad.test.ts` | 20 | Cabeceras de helmet, CORS, cambios desde otra web (403), JSON mal escrito (400), datos de más de 10 kB (413), rutas que no existen (404), path traversal, inyección SQL en la URL, errores sin detalles internos y textos con SQL o `<script>` |
| `servicios.test.ts` | 12 | Que las consultas son parametrizadas: la inyección SQL va en la lista de parámetros y nunca en el texto SQL; que UPDATE y DELETE siempre llevan WHERE |
| `tipos.test.ts` | 2 | GET /api/tipos y su error 500 |
| `permisos.test.ts` | 11 | Que sin sesión, o con una caducada o inventada, no se puede crear, cambiar ni borrar (401), y que leer es público |
| `sesion.test.ts` | 16 | Entrar y salir, la cookie, que la contraseña no se guarda, y que al sexto intento se bloquea (429), también con 20 peticiones a la vez |
| `limite.test.ts` | 2 | El límite de peticiones: la 301 recibe 429 |

`limite.test.ts` va en un archivo aparte porque Vitest ejecuta cada archivo por separado: así su contador empieza de cero y no bloquea las demás pruebas.

En las pruebas de errores (400 y 404) también compruebo que **no se llama al service**: si los datos no son válidos, no llegan a la base de datos.

### Comprobar que las pruebas detectan fallos

Para asegurarme de que las pruebas sirven, quité a propósito una protección (helmet) y ejecuté `npm test`: fallaron 4 pruebas. Al volver a ponerla, pasaron todas (entonces eran 83).

### Resultado

```
 Test Files  8 passed (8)
      Tests  116 passed (116)
```

Además, `npm run typecheck` revisa `src` y `tests` sin errores, y `npm audit` encuentra 0 vulnerabilidades.

## 2. Pruebas manuales

### Versión 1 en Vercel

Después de cada cambio importante (las capas y la seguridad), probé el CRUD completo en la aplicación desplegada (https://fincatrack-practica.vercel.app), comprobando el gasto total en cada paso:

| Paso | Acción | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Abrir la app | 6 trabajos, total 264 € | ✅ |
| 2 | Crear: Riego, Parcela 4, Hass, 2 h × 6 €/h | Trabajo de 12 €, total 276 € | ✅ |
| 3 | Editar ese trabajo a 3 h | Trabajo de 18 €, total 282 € | ✅ |
| 4 | Borrarlo y confirmar | Total de nuevo 264 € | ✅ |
| 5 | Recargar (F5) en /tarifas | La página carga, sin error 404 | ✅ |

También comprobé que el formulario no deja guardar sin el tipo de trabajo o sin el precio (sale el aviso en rojo), y en local que `/api/trabajos` devuelve los 6 trabajos y `/api/usuarios` responde `{"error":"Ruta no encontrada"}`.

### Versión 2: naranjos y limonero

La v2 la probé en local, con el servidor conectado a la rama `v2` de Neon, que tiene los 6 trabajos de antes y 3 nuevos de los naranjos y el limonero:

| Paso | Acción | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Abrir la app | 9 trabajos, total 306 €, cajas Hass 200 €, Bacon 64 €, Naranjo 36 € y Limonero 6 € | ✅ |
| 2 | Pulsar el filtro Naranjo | Solo sus 2 trabajos, total 36 € | ✅ |
| 3 | Crear: Riego, Huerto, Limonero, 1 h × 6 €/h | Total 312 €, Limonero 12 € | ✅ |
| 4 | En Neon, meter un trabajo con la variedad `Mango` | Error del CHECK `trabajos_variedad_check` | ✅ |

Antes de juntar la rama `v2` con `main` también comprobé que `npm run lint` y `npm run build` del frontend terminan sin errores.

### Propuesta completa: sesión, parcelas y resumen del mes

Se prueba en local, con el servidor conectado a una rama de Neon que es una copia de los datos:

| Paso | Acción | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Abrir la app sin iniciar sesión | Se ven los trabajos, pero no los botones Editar y Eliminar | Pendiente |
| 2 | Pulsar Nuevo trabajo | Pide iniciar sesión y, al entrar, abre el formulario | Pendiente |
| 3 | Elegir una parcela en el filtro | Solo salen sus trabajos | Pendiente |
| 4 | Mirar el resumen del mes | Cuántos trabajos hay de cada tipo, las horas y el gasto | Pendiente |
| 5 | Crear un trabajo y borrarlo | El total vuelve a ser el de antes | Pendiente |
| 6 | Cerrar sesión | Desaparecen los botones Editar y Eliminar | Pendiente |

## Qué se podría añadir

- Pruebas de los services contra una base de datos de pruebas, por ejemplo otra rama de Neon solo para tests, como la que usé para la v2.
- Pruebas de los componentes de React con React Testing Library.