# Drizzle ORM: investigación

En FincaTrack he escrito las consultas en **SQL a mano**, con el driver de Neon
(`@neondatabase/serverless`). Aquí explico qué es un ORM, qué es Drizzle y cómo
quedaría FincaTrack si lo usara.

## 1. Qué es un ORM

Un **ORM** (*Object-Relational Mapping*) es una librería que hace de traductor entre
el código y la base de datos. En vez de escribir el SQL como texto, describes las
tablas en el lenguaje de programación y haces las consultas con funciones.

| Sin ORM (lo que he hecho) | Con ORM |
|---|---|
| Escribo el SQL como texto | Uso funciones de TypeScript |
| TypeScript no sabe qué columnas hay | TypeScript conoce las tablas y avisa de errores |
| Creo las tablas con `schema.sql` | El ORM genera las tablas (migraciones) |
| Tengo que traducir `precio_hora` a `precioHora` | El ORM lo hace él |

## 2. Qué es Drizzle

**Drizzle ORM** es un ORM para TypeScript que funciona con PostgreSQL, MySQL, SQLite
y otras bases de datos. Sus ideas principales:

- **Se parece al SQL**: su lema es *«If you know SQL, you know Drizzle»*. Si sabes
  SQL, entiendes sus consultas.
- **El esquema se escribe en TypeScript**, con `pgTable`. Así TypeScript conoce las
  columnas y su tipo.
- **Es ligero** (no tiene dependencias) y está pensado para funcionar en servidores
  *serverless*, como Vercel.
- **Funciona con Neon**, usando el mismo driver que ya uso.
- Tiene una herramienta, **drizzle-kit**, para crear y cambiar las tablas:
  - `drizzle-kit push`: aplica los cambios del esquema directamente (para probar).
  - `drizzle-kit generate` y `drizzle-kit migrate`: crean archivos de migración
    y los aplican (para llevar un historial de cambios).

## 3. Cómo quedaría FincaTrack con Drizzle

### El esquema (en vez de `schema.sql`)

```ts
import { pgTable, uuid, varchar, text, numeric, date, timestamp } from 'drizzle-orm/pg-core'

export const tiposTrabajo = pgTable('tipos_trabajo', {
  id: uuid().primaryKey().defaultRandom(),
  nombre: varchar({ length: 50 }).notNull().unique(),
  descripcion: text(),
  precioHora: numeric('precio_hora', { precision: 8, scale: 2 }),
})

export const trabajos = pgTable('trabajos', {
  id: uuid().primaryKey().defaultRandom(),
  fecha: date().notNull(),
  parcela: varchar({ length: 50 }).notNull(),
  variedad: varchar({ length: 10 }).notNull(),
  descripcion: text().notNull().default(''),
  horas: numeric({ precision: 5, scale: 2 }),
  precioHora: numeric('precio_hora', { precision: 8, scale: 2 }),
  gasto: numeric({ precision: 10, scale: 2 }).notNull().default('0'),
  tipoId: uuid('tipo_id').notNull().references(() => tiposTrabajo.id),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
})
```

Es lo mismo que mi `schema.sql`, pero en TypeScript: `primaryKey()` es la clave
primaria, `notNull()` es `NOT NULL` y `references()` es la clave foránea.

### Una consulta (en vez de escribir el SQL)

Lo que en mi servidor es:

```ts
sql.query('DELETE FROM trabajos WHERE id = $1 RETURNING id', [id])
```

con Drizzle sería:

```ts
db.delete(trabajos).where(eq(trabajos.id, id)).returning({ id: trabajos.id })
```

Drizzle también usa **consultas parametrizadas** por dentro, así que sigue estando
protegido contra la inyección SQL.

## 4. Ventajas e inconvenientes

**Ventajas**
- TypeScript avisa si escribo mal el nombre de una columna o de una tabla.
- El esquema está en un solo sitio y las migraciones guardan el historial de cambios.
- Menos código repetido para pasar de `snake_case` a `camelCase`.

**Inconvenientes**
- Hay que aprender su forma de escribir las consultas.
- Es una capa más entre el código y la base de datos.
- La versión 1.0 todavía está en fase de prueba (*release candidate*).

## 5. Por qué no lo he usado

En esta práctica quería **aprender SQL de verdad**: crear las tablas, las relaciones
y las consultas con JOIN y GROUP BY yo mismo. Con un ORM eso queda escondido.
Para un proyecto más grande, con más tablas y cambios frecuentes, sí usaría un ORM
como Drizzle, por la seguridad de tipos y las migraciones.

## Fuentes

- Documentación de Drizzle ORM: https://orm.drizzle.team/docs/overview
- Guía de Drizzle con Neon: https://orm.drizzle.team/docs/get-started/neon-new