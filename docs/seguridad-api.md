# Seguridad de la API

Medidas de seguridad del servidor de FincaTrack (Express 5 + TypeScript) y cómo se comprueban. La seguridad de la base de datos está en [seguridad-db.md](seguridad-db.md).

## Medidas

| Medida | Dónde | Qué evita |
|---|---|---|
| Consultas parametrizadas (`$1`, `$2`…) | `services/` | Inyección SQL: los datos del usuario nunca van dentro del texto SQL |
| Clave de administrador para escribir (`CLAVE_ADMIN`) | `middleware/exigirClave.ts` | Que alguien sin permiso cree, cambie o borre trabajos (responde 401) |
| Validación de todos los datos | `trabajosController.ts` | Datos incorrectos, fechas que no existen, textos demasiado largos y números que no caben en la base de datos |
| Cabeceras de seguridad con **helmet** | `app.ts` | Que se sepa que el servidor es Express (`X-Powered-By`), clickjacking (`X-Frame-Options`) y que el navegador adivine el tipo de contenido (`X-Content-Type-Options: nosniff`) |
| **CORS** cerrado | `app.ts` | Que otras webs llamen a la API desde el navegador. Solo se permiten `https://fincatrack-practica.vercel.app` y `http://localhost:5173` |
| Límite de tamaño: 10 kB | `app.ts` | Que se manden datos enormes para saturar el servidor (responde 413) |
| Límite de peticiones: 100 cada 15 minutos por IP | `app.ts` (express-rate-limit) | Abusos y ataques de fuerza bruta (responde 429) |
| JSON mal escrito → 400 | `app.ts` | Que un error del usuario parezca un fallo del servidor |
| Rutas que no existen → 404 en JSON | `app.ts` | Que se vean páginas de error de Express |
| Errores internos sin detalles | `app.ts` | Que el usuario vea datos internos (por ejemplo, el usuario de la base de datos). El detalle solo sale en la consola del servidor |
| Secretos en variables de entorno | `.env` y Vercel | Que la contraseña de la base de datos llegue a GitHub |
| `npm audit` | Terminal | Usar librerías con vulnerabilidades conocidas (resultado: 0) |

## Límites de la validación

Coinciden con las columnas de `sql/schema.sql`, para que un dato que no cabe dé un 400 claro y no un error de la base de datos:

| Campo | Límite |
|---|---|
| parcela | Máximo 50 caracteres (VARCHAR(50)) |
| descripción | Máximo 500 caracteres |
| horas | Más de 0 y hasta 999,99 (NUMERIC(5, 2)) |
| precioHora | De 0 a 999.999,99 (NUMERIC(8, 2)) |
| gasto | De 0 a 99.999.999,99 (NUMERIC(10, 2)) |
| fecha | Formato AAAA-MM-DD y que exista (2026-02-31 no vale) |

## Cómo se comprueba

Las pruebas automáticas (`cd server` y `npm test`) comprueban cada medida. Ver [testing.md](testing.md).

- `seguridad.test.ts`: cabeceras, CORS, JSON mal escrito, datos de más de 10 kB, rutas que no existen, path traversal, inyección SQL en la URL, errores sin detalles y textos con SQL o `<script>`.
- `servicios.test.ts`: los datos con inyección SQL van en la lista de parámetros y nunca en el texto SQL.
- `validacion.test.ts`: 26 tipos de datos no válidos, casos límite y limpieza de los datos.
- `permisos.test.ts`: sin clave o con una incorrecta no se puede crear, cambiar ni borrar.
- `limite.test.ts`: la petición 101 recibe un 429.

## Lo que se podría añadir

- **Login** (por ejemplo, con JWT) para que cada finca solo vea sus trabajos. Ahora leer es público y hay una sola clave de administrador para escribir.
- Un límite de peticiones compartido entre las funciones de Vercel (con una base de datos como Redis), porque ahora cada instancia lleva su propio contador.
- HTTPS ya lo pone Vercel; en un servidor propio habría que configurarlo.