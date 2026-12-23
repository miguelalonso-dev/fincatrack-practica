# Pruebas de FincaTrack

En FincaTrack he hecho dos tipos de pruebas:

1. **Pruebas automáticas** de la API, con Vitest y Supertest.
2. **Pruebas manuales** de la aplicación desplegada en Vercel.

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

El script `test` de `server/package.json` ejecuta `vitest run`. Las pruebas están en `server/tests/api.test.ts`.

### Sin tocar la base de datos (mocks)

Las pruebas **no se conectan a Neon**. Con `vi.mock` sustituyo el service de trabajos (`trabajosService.ts`) por funciones falsas, y en cada prueba decido qué devuelven.

Esto es posible gracias a la **arquitectura por capas** (ver [api.md](api.md)): como toda la parte de base de datos está en los services, puedo probar las routes y los controllers (la validación y los códigos de respuesta) sin tocar los datos reales.

Ventajas:

- Son muy rápidas (menos de medio segundo).
- No crean ni borran trabajos de verdad.
- Funcionan sin internet y sin `.env`.

### Lo que se prueba (13 pruebas)

| Ruta | Prueba | Resultado esperado |
|---|---|---|
| GET /api/salud | El servidor responde | 200 y `{ ok: true }` |
| GET /api/trabajos | Devuelve la lista del service | 200 y la lista |
| GET /api/trabajos | La base de datos falla | 500 y un mensaje general |
| POST /api/trabajos | Trabajo válido | 201 y el trabajo creado |
| POST /api/trabajos | Fecha con formato incorrecto (`23/12/2026`) | 400 «La fecha no es válida» |
| POST /api/trabajos | Variedad que no es Hass ni Bacon | 400 |
| POST /api/trabajos | Gasto negativo | 400 |
| POST /api/trabajos | Tipo que no existe | 400 «Ese tipo de trabajo no existe» |
| PUT /api/trabajos/:id | Editar un trabajo | 200 y el trabajo editado |
| PUT /api/trabajos/:id | El id no es un UUID | 404 |
| PUT /api/trabajos/:id | El trabajo no existe | 404 «Trabajo no encontrado» |
| DELETE /api/trabajos/:id | Borrar un trabajo | 204 |
| DELETE /api/trabajos/:id | El trabajo no existe | 404 |

En las pruebas de errores (400), también compruebo que **no se llama al service**: si los datos no son válidos, no llegan a la base de datos.

### Resultado

```
 Test Files  1 passed (1)
      Tests  13 passed (13)
```

Además, `npm run typecheck` revisa con TypeScript tanto `src` como `tests`, sin errores.

## 2. Pruebas manuales en Vercel

Después de separar el backend por capas, probé el CRUD completo en la aplicación desplegada (https://fincatrack-practica.vercel.app), comprobando el gasto total en cada paso:

| Paso | Acción | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Abrir la app | 6 trabajos, total 264 € | ✅ |
| 2 | Crear: Riego, Parcela 4, Hass, 2 h × 6 €/h | Trabajo de 12 €, total 276 € | ✅ |
| 3 | Editar ese trabajo a 3 h | Trabajo de 18 €, total 282 € | ✅ |
| 4 | Borrarlo y confirmar | Total de nuevo 264 € | ✅ |
| 5 | Recargar (F5) en /tarifas | La página carga, sin error 404 | ✅ |

También comprobé que el formulario no deja guardar sin elegir el tipo de trabajo (sale el aviso en rojo) y que la API devuelve los 6 tipos con su tarifa en `/api/tipos`.

## Qué se podría añadir

- Pruebas de los services contra una base de datos de pruebas (por ejemplo, una rama de Neon solo para tests).
- Pruebas de los componentes de React con React Testing Library.