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

### `parcelas`

Los bancales de la finca. Cada parcela tiene sus trabajos.

| Columna       | Tipo           | Restricciones                          |
|---------------|----------------|----------------------------------------|
| `id`          | UUID           | Clave primaria, se genera sola         |
| `nombre`      | VARCHAR(50)    | Obligatorio y único (sin distinguir mayúsculas) |

### `trabajos`

Cada trabajo apuntado en la finca.

| Columna       | Tipo           | Restricciones                          |
|---------------|----------------|----------------------------------------|
| `id`          | UUID           | Clave primaria, se genera sola         |
| `fecha`       | DATE           | Obligatorio                            |
| `variedad`    | VARCHAR(10)    | Obligatorio: `Hass`, `Bacon`, `Naranjo` o `Limonero` |
| `descripcion` | TEXT           | Obligatorio, vacío por defecto         |
| `horas`       | NUMERIC(5, 2)  | Opcional, más de 0                     |
| `precio_hora` | NUMERIC(8, 2)  | Opcional, 0 o más                      |
| `gasto`       | NUMERIC(10, 2) | Obligatorio, 0 o más                   |
| `tipo_id`     | UUID           | Obligatorio, clave foránea a `tipos_trabajo` |
| `parcela_id`  | UUID           | Obligatorio, clave foránea a `parcelas` |
| `creado_en`   | TIMESTAMPTZ    | Fecha y hora de creación, automática   |

### `usuarios`, `sesiones` e `intentos_login`

Son para el inicio de sesión. Cómo se usan está en [seguridad-api.md](seguridad-api.md).

| Tabla | Qué guarda |
|---|---|
| `usuarios` | El nombre y el hash de la contraseña, nunca la contraseña |
| `sesiones` | El hash del token, de qué usuario es y cuándo caduca |
| `intentos_login` | Los intentos de entrar de los últimos 15 minutos |

## 3. Las relaciones

```mermaid
erDiagram
    tipos_trabajo ||--o{ trabajos : "tiene"
    parcelas ||--o{ trabajos : "tiene"
    usuarios ||--o{ sesiones : "abre"
    parcelas {
        uuid id PK
        varchar nombre
    }
    usuarios {
        uuid id PK
        varchar nombre
        text clave_hash
    }
    sesiones {
        char token_hash PK
        uuid usuario_id FK
        timestamptz caduca
    }
    tipos_trabajo {
        uuid id PK
        varchar nombre
        text descripcion
        numeric precio_hora
    }
    trabajos {
        uuid id PK
        date fecha
        varchar variedad
        numeric gasto
        uuid tipo_id FK
        uuid parcela_id FK
    }
```

Son relaciones **uno a muchos**: una parcela tiene muchos trabajos, un tipo de trabajo (por ejemplo, Poda) tiene muchos
trabajos, y cada trabajo es de **una sola** parcela y de **un solo** tipo.

`trabajos.tipo_id` es una **clave foránea** que apunta a `tipos_trabajo.id`. La base de
datos no deja guardar un trabajo con un tipo que no exista. `trabajos.parcela_id` hace lo mismo
con `parcelas.id`, y `ON DELETE RESTRICT` no deja borrar una parcela que tiene trabajos.

## 4. Decisiones que he tomado

- **UUID en vez de números (1, 2, 3…)**: no se pueden adivinar, y se pueden generar en
  cualquier sitio sin que se repitan.
- **Tipos en su propia tabla**: el nombre y la tarifa se guardan una sola vez. Si cambia
  la tarifa de la poda, se cambia en un solo sitio.
- **Parcelas en su propia tabla**: antes el nombre se escribía en cada trabajo, y «Parcela 1»
  y «parcela 1» parecían dos distintas. Ahora el nombre está una sola vez.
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
| `sql/seed.sql`       | Mete datos de ejemplo: 6 tipos, 4 parcelas y 9 trabajos (3 son de la v2) |
| `sql/propuesta-1-preparar.sql` | Pasa una base de datos de la v2 a la nueva: crea las tablas y une los trabajos con su parcela |
| `sql/propuesta-2-terminar.sql` | Quita la columna de texto `parcela`, cuando la app nueva ya funciona |
| `sql/consultas.sql`  | Consultas de práctica: JOIN, GROUP BY, INSERT, UPDATE…    |

Para crear la base de datos desde cero: ejecutar `schema.sql` y después `seed.sql` en el
SQL Editor de Neon.