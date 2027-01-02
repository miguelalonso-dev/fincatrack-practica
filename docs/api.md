# API de FincaTrack

API REST hecha con **Express 5 + TypeScript** que guarda los trabajos de la finca en **PostgreSQL (Neon)**.

- En producción: https://fincatrack-practica-api.vercel.app/api
- En local: http://localhost:3000/api

## Arquitectura por capas

Cada petición pasa por tres capas. Cada una hace una sola cosa:

```
Petición → routes → controllers → services → base de datos (Neon)
```

| Capa | Carpeta | Qué hace |
|---|---|---|
| Routes | `server/src/routes/` | Dice qué URL y qué método van a qué función del controller |
| Controllers | `server/src/controllers/` | Comprueba los datos que llegan (`req`) y manda la respuesta (`res`) con su código |
| Services | `server/src/services/` | Hace las consultas SQL. No sabe nada de Express |

```
server/src/
├── app.ts                         # Express, middlewares y errores
├── index.ts                       # Arranca el servidor en local
├── lib/
│   ├── db.ts                      # Conexión con Neon
│   ├── claves.ts                  # Hash de las contraseñas (scrypt)
│   └── cookieSesion.ts            # La cookie de la sesión
├── middleware/
│   ├── exigirSesion.ts            # Sin sesión no se puede escribir
│   └── origen.ts                  # Rechaza cambios que vienen de otra web
├── routes/
│   ├── parcelas.ts
│   ├── sesion.ts
│   ├── tipos.ts
│   └── trabajos.ts
├── controllers/
│   ├── parcelasController.ts
│   ├── sesionController.ts
│   ├── tiposController.ts
│   └── trabajosController.ts
└── services/
    ├── parcelasService.ts
    ├── sesionService.ts
    ├── tiposService.ts
    └── trabajosService.ts
```

Ventajas de separarlo así:

- Cada archivo es corto y se entiende solo.
- Si mañana cambio PostgreSQL por otra base de datos (o uso un ORM como Drizzle), solo cambio los services.
- La validación está en un único sitio: el controller.

## Rutas

| Método | Ruta | Qué hace | Respuesta correcta |
|---|---|---|---|
| GET | `/api/salud` | Comprueba que el servidor responde | 200 |
| GET | `/api/tipos` | Lista los tipos de trabajo con su tarifa | 200 |
| GET | `/api/parcelas` | Lista las parcelas con su número de trabajos | 200 |
| GET | `/api/sesion` | Dice quién ha entrado: `{ "usuario": "nombre" }` o `null` | 200 |
| POST | `/api/sesion` | Inicia sesión con `{ "usuario", "clave" }` y crea la cookie | 200 |
| DELETE | `/api/sesion` | Cierra la sesión | 204 |
| GET | `/api/trabajos` | Lista los trabajos, del más nuevo al más viejo | 200 |
| POST | `/api/trabajos` | Crea un trabajo | 201 |
| PUT | `/api/trabajos/:id` | Edita un trabajo | 200 |
| DELETE | `/api/trabajos/:id` | Borra un trabajo | 204 (sin contenido) |

## Formato de un trabajo

Lo que se manda en el cuerpo (JSON) de POST y PUT:

```json
{
  "fecha": "2026-12-23",
  "parcela": "Parcela 4",
  "variedad": "Hass",
  "tipo": "Riego",
  "descripcion": "Riego de la parcela 4",
  "horas": 2,
  "precioHora": 6,
  "gasto": 12
}
```

La API devuelve el mismo trabajo con su `id` (un UUID que genera PostgreSQL).

## Validación

El controller comprueba los datos antes de llamar al service:

| Campo | Regla |
|---|---|
| fecha | Obligatoria, formato `AAAA-MM-DD` |
| parcela | Obligatoria, el nombre de la parcela. Si no existe, se crea |
| variedad | `Hass`, `Bacon`, `Naranjo` o `Limonero` |
| tipo | Obligatorio y tiene que existir en la tabla `tipos_trabajo` |
| gasto | Número de 0 o más |
| horas | Opcional; si viene, más de 0 |
| precioHora | Opcional; si viene, 0 o más |

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| 200 | La petición ha ido bien |
| 201 | Trabajo creado |
| 204 | Trabajo borrado |
| 400 | Faltan datos o no son válidos (por ejemplo, `{ "error": "La fecha no es válida" }`) |
| 401 | No hay sesión iniciada, o el usuario o la contraseña no son correctos |
| 403 | El cambio viene de otra página web |
| 404 | El trabajo no existe o el id no es un UUID válido |
| 429 | Demasiados intentos de entrar (5 en 15 minutos) o demasiadas peticiones |
| 500 | Error del servidor o de la base de datos (el detalle solo sale en la consola) |

## Seguridad

- Leer es público. Para crear, editar o borrar trabajos hay que iniciar sesión: lo comprueba el middleware `exigirSesion`. Cómo funciona está en [seguridad-api.md](seguridad-api.md).
- Todas las consultas son **parametrizadas** (`$1`, `$2`…), así que no se puede hacer inyección SQL.
- La cadena de conexión está en la variable de entorno `DATABASE_URL` (en `.env` en local y en Vercel en producción). Nunca se sube a GitHub.
- Los errores internos no se enseñan al usuario: solo un mensaje general.