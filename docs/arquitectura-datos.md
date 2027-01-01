# Arquitectura de datos

Este documento explica cómo se guardan los datos de FincaTrack en la base de datos
**PostgreSQL** alojada en **Neon** (región Frankfurt, plan gratuito).

## 1. Por qué una base de datos

Hasta ahora los trabajos se guardaban en el `localStorage` del navegador. Eso tiene
problemas:

- Los datos solo existen en **ese** navegador: en otro ordenador o en el móvil no están.
- Si se borra el historial, **se pierden**.
- No se pueden compartir entre varias personas.

Con una base de datos en la nube, los datos están en un único sitio y la app los pide
al servidor.

## 2. Las tablas

### `tipos_trabajo`

Cada tipo de trabajo, con su tarifa por hora.

| Columna       | Tipo           | Restricciones                          |
|---------------|----------------|----------------------------------------|
| `id`          | UUID           | Clave primaria, se genera sola         |
| `nombre`      | VARCHAR(50)    | Obligatorio y único                    |
| `descripcion` | TEXT           | Opcional                               |
| `precio_hora` | NUMERIC(8, 2)  | Opcional, 0 o más                      |

### `trabajos`

Cada trabajo apuntado en la finca.

| Columna       | Tipo           | Restricciones                          |
|---------------|----------------|----------------------------------------|
| `id`          | UUID           | Clave primaria, se genera sola         |
| `fecha`       | DATE           | Obligatorio                            |
| `parcela`     | VARCHAR(50)    | Obligatorio                            |
| `variedad`    | VARCHAR(10)    | Obligatorio: `Hass`, `Bacon`, `Naranjo` o `Limonero` |
| `descripcion` | TEXT           | Obligatorio, vacío por defecto         |
| `horas`       | NUMERIC(5, 2)  | Opcional, más de 0                     |
| `precio_hora` | NUMERIC(8, 2)  | Opcional, 0 o más                      |
| `gasto`       | NUMERIC(10, 2) | Obligatorio, 0 o más                   |
| `tipo_id`     | UUID           | Obligatorio, clave foránea             |
| `creado_en`   | TIMESTAMPTZ    | Fecha y hora de creación, automática   |

## 3. La relación

```mermaid
erDiagram
    tipos_trabajo ||--o{ trabajos : "tiene"
    tipos_trabajo {
        uuid id PK
        varchar nombre
        text descripcion
        numeric precio_hora
    }
    trabajos {
        uuid id PK
        date fecha
        varchar parcela
        varchar variedad
        numeric gasto
        uuid tipo_id FK
    }
```

Es una relación **uno a muchos**: un tipo de trabajo (por ejemplo, Poda) tiene muchos
trabajos, y cada trabajo es de **un solo** tipo.

`trabajos.tipo_id` es una **clave foránea** que apunta a `tipos_trabajo.id`. La base de
datos no deja guardar un trabajo con un tipo que no exista.

## 4. Decisiones que he tomado

- **UUID en vez de números (1, 2, 3…)**: no se pueden adivinar, y se pueden generar en
  cualquier sitio sin que se repitan.
- **Tipos en su propia tabla**: el nombre y la tarifa se guardan una sola vez. Si cambia
  la tarifa de la poda, se cambia en un solo sitio.
- **El precio por hora también se guarda en cada trabajo**: así, si mañana sube la
  tarifa, los trabajos antiguos conservan el precio que se pagó entonces.
- **NUMERIC para el dinero**: guarda los céntimos exactos. Los números con decimales
  normales pueden dar errores de redondeo.
- **Horas y precio opcionales**: no todos los trabajos se pagan por horas; a veces el
  gasto se pone a mano.
- **Índices** en `tipo_id` y `fecha`: para buscar rápido por tipo y ordenar por fecha.

## 5. Los archivos SQL

| Archivo              | Qué hace                                                  |
|----------------------|-----------------------------------------------------------|
| `sql/schema.sql`     | Crea las tablas (se puede ejecutar varias veces)          |
| `sql/seed.sql`       | Mete datos de ejemplo: 6 tipos y 9 trabajos (3 son de la v2) |
| `sql/consultas.sql`  | Consultas de práctica: JOIN, GROUP BY, INSERT, UPDATE…    |

Para crear la base de datos desde cero: ejecutar `schema.sql` y después `seed.sql` en el
SQL Editor de Neon.