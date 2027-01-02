# Seguridad de la API

Medidas de seguridad del servidor de FincaTrack (Express 5 + TypeScript) y cómo se comprueban. La seguridad de la base de datos está en [seguridad-db.md](seguridad-db.md).

## Medidas

| Medida | Dónde | Qué evita |
|---|---|---|
| Consultas parametrizadas (`$1`, `$2`…) | `services/` | Inyección SQL: los datos del usuario nunca van dentro del texto SQL |
| Inicio de sesión para escribir | `middleware/exigirSesion.ts` | Que alguien sin permiso cree, cambie o borre trabajos (responde 401) |
| Contraseñas con hash (scrypt y sal) | `lib/claves.ts` | Que alguien que vea la base de datos sepa las contraseñas |
| Límite de intentos: 5 cada 15 minutos | `services/sesionService.ts` | Que se prueben contraseñas sin parar (responde 429) |
| Cookie `HttpOnly`, `Secure` y `SameSite=Strict` | `lib/cookieSesion.ts` | Que un script robe la sesión o que otra web la aproveche |
| Comprobar el origen de los cambios | `middleware/origen.ts` | CSRF: que otra web haga cambios con una sesión abierta (responde 403) |
| Validación de todos los datos | `trabajosController.ts` | Datos incorrectos, fechas que no existen, textos demasiado largos y números que no caben en la base de datos |
| Cabeceras de seguridad con **helmet** | `app.ts` | Que se sepa que el servidor es Express (`X-Powered-By`), clickjacking (`X-Frame-Options`) y que el navegador adivine el tipo de contenido (`X-Content-Type-Options: nosniff`) |
| **CORS** cerrado | `app.ts` | Que otras webs llamen a la API desde el navegador. Solo se permiten `https://fincatrack-practica.vercel.app` y `http://localhost:5173` |
| Límite de tamaño: 10 kB | `app.ts` | Que se manden datos enormes para saturar el servidor (responde 413) |
| Límite de peticiones: 300 cada 15 minutos por IP | `app.ts` (express-rate-limit) | Abusos (responde 429) |
| JSON mal escrito → 400 | `app.ts` | Que un error del usuario parezca un fallo del servidor |
| Rutas que no existen → 404 en JSON | `app.ts` | Que se vean páginas de error de Express |
| Errores internos sin detalles | `app.ts` | Que el usuario vea datos internos (por ejemplo, el usuario de la base de datos). El detalle solo sale en la consola del servidor |
| Secretos en variables de entorno | `.env` y Vercel | Que la contraseña de la base de datos llegue a GitHub |
| `npm audit` | Terminal | Usar librerías con vulnerabilidades conocidas (resultado: 0) |

## Cómo funciona el inicio de sesión

1. La persona escribe su usuario y su contraseña, y la web los manda a `POST /api/sesion`.
2. El servidor apunta el intento y cuenta cuántos hay en los últimos 15 minutos. Si son más de 5, responde 429 sin mirar la contraseña.
3. Busca el usuario, calcula el hash de la contraseña recibida con la misma **sal** y lo compara con el guardado.
4. Si coincide, crea un **token** al azar de 32 bytes. Lo manda al navegador en una cookie y guarda su hash en la tabla `sesiones`.
5. En cada cambio, el navegador manda la cookie y `exigirSesion` busca esa sesión. Dura 7 días.
6. Al salir, la sesión se borra de la base de datos: aunque alguien tuviera el token, ya no vale.

Decisiones:

- **Hash, no cifrado.** Lo cifrado se puede descifrar con una clave; un hash no se puede deshacer. Por eso ni yo puedo ver las contraseñas.
- **scrypt** viene con Node.js, así que no hace falta otra librería. Es lento a propósito, y eso frena a quien quiera probar millones de contraseñas.
- **El mismo mensaje** si falla el usuario o la contraseña, para no decir qué usuarios existen.
- **Primero se apunta el intento y después se cuenta.** Al revés, muchas peticiones a la vez podrían contar 0 y pasar todas.
- **No hay página de registro.** Los usuarios se crean con `npm run crear-usuario`. El mismo comando cambia la contraseña de uno que ya existe y cierra sus sesiones.

## Límites de la validación

Coinciden con las columnas de `sql/schema.sql`, para que un dato que no cabe dé un 400 claro y no un error de la base de datos:

| Campo | Límite |
|---|---|
| usuario | Máximo 30 caracteres (VARCHAR(30)) |
| contraseña | De 12 a 200 caracteres al crearla |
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
- `permisos.test.ts`: sin sesión, o con una inventada, no se puede crear, cambiar ni borrar.
- `sesion.test.ts`: entrar, salir, la cookie, el hash de la contraseña y el límite de intentos.
- `limite.test.ts`: la petición 301 recibe un 429.

## Lo que se podría añadir

- Guardar quién ha apuntado cada trabajo, para cuando mi compañero tenga su usuario.
- Que cada finca solo vea sus trabajos. Ahora leer es público.
- Un límite de peticiones compartido entre las funciones de Vercel (con una base de datos como Redis), porque ahora cada instancia lleva su propio contador.
- HTTPS ya lo pone Vercel; en un servidor propio habría que configurarlo.