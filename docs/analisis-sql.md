# Análisis SQL

> Los resultados son de la versión 1, con 6 trabajos. Con los 3 de la versión 2
> (naranjos y limonero) hay 9 trabajos y el total es de 306 €.
>
> Entonces la parcela era un texto en `trabajos`. Ahora está en su tabla `parcelas`:
> las consultas al día, con sus JOIN, están en `sql/consultas.sql`.

Consultas que he ejecutado en el SQL Editor de Neon sobre los datos de ejemplo
(`sql/seed.sql`), con lo que hace cada una y el resultado que dio.
Todas están en `sql/consultas.sql`.

## 1. Trabajos con el nombre de su tipo (INNER JOIN)

```sql
SELECT t.fecha, t.parcela, t.variedad, tt.nombre AS tipo, t.descripcion, t.gasto
FROM trabajos t
INNER JOIN tipos_trabajo tt ON t.tipo_id = tt.id
ORDER BY t.fecha DESC;
```

- `INNER JOIN` junta cada trabajo con **su** tipo usando la clave foránea `tipo_id`.
- `AS tipo` cambia el nombre de la columna en el resultado.
- `t` y `tt` son **alias**: nombres cortos para las tablas.
- `ORDER BY t.fecha DESC`: de la fecha más nueva a la más vieja.

**Resultado:** 6 filas, de la poda del 20/12/2026 a la recolección del 20/11/2026, con
el nombre del tipo en vez del UUID. Es la consulta que usará la ruta `GET /api/trabajos`.

## 2. Trabajos y gasto por tipo (LEFT JOIN + GROUP BY + COUNT)

```sql
SELECT tt.nombre AS tipo, COUNT(t.id) AS num_trabajos, COALESCE(SUM(t.gasto), 0) AS gasto_total
FROM tipos_trabajo tt
LEFT JOIN trabajos t ON t.tipo_id = tt.id
GROUP BY tt.nombre
ORDER BY gasto_total DESC;
```

- `LEFT JOIN` saca **todos** los tipos, aunque no tengan trabajos.
  Con `INNER JOIN` no saldrían Abonado ni Otro.
- `GROUP BY` hace un grupo por tipo; `COUNT` cuenta y `SUM` suma dentro de cada grupo.
- `COALESCE(…, 0)`: si un tipo no tiene trabajos, la suma es `NULL` y la cambia por 0.

**Resultado:**

| tipo        | num_trabajos | gasto_total |
|-------------|--------------|-------------|
| Poda        | 2            | 150.00      |
| Riego       | 2            | 55.00       |
| Tratamiento | 1            | 39.00       |
| Recolección | 1            | 20.00       |
| Abonado     | 0            | 0           |
| Otro        | 0            | 0           |

**Conclusión:** la poda es el trabajo en el que más se gasta.

## 3. Gasto por variedad (GROUP BY)

```sql
SELECT variedad, COUNT(*) AS num_trabajos, SUM(gasto) AS gasto_total
FROM trabajos
GROUP BY variedad;
```

**Resultado:** Hass, 4 trabajos y 200 €; Bacon, 2 trabajos y 64 €. Total: 264 €.
Es lo mismo que calcula el componente `ResumenGastos` del frontend.

## 4. Gasto por mes

```sql
SELECT TO_CHAR(fecha, 'YYYY-MM') AS mes, SUM(gasto) AS gasto_total
FROM trabajos
GROUP BY mes
ORDER BY mes;
```

- `TO_CHAR(fecha, 'YYYY-MM')` deja solo el año y el mes, como el `slice(0, 7)` del
  componente `GraficoGastos`.

**Resultado:** noviembre de 2026, 20 €; diciembre de 2026, 244 €.

## 5. INSERT, UPDATE y DELETE

```sql
INSERT INTO trabajos (fecha, parcela, variedad, descripcion, horas, precio_hora, gasto, tipo_id)
VALUES ('2026-12-21', 'Parcela 3', 'Bacon', 'Abonado de prueba', 2, 6, 12,
  (SELECT id FROM tipos_trabajo WHERE nombre = 'Abonado'));

UPDATE tipos_trabajo SET precio_hora = 16 WHERE nombre = 'Poda';

DELETE FROM trabajos WHERE descripcion = 'Abonado de prueba';
```

- El `INSERT` busca el id del tipo con una **subconsulta**, porque el UUID lo genera
  PostgreSQL.
- **Resultado:** `INSERT 1`, `UPDATE 1` y `DELETE 1`: cada uno afectó a una fila.
- **Importante:** `UPDATE` y `DELETE` llevan siempre `WHERE`. Sin él, cambiarían o
  borrarían **todas** las filas de la tabla.

## 6. Prueba de la restricción CHECK

```sql
INSERT INTO trabajos (fecha, parcela, variedad, gasto, tipo_id)
VALUES ('2026-12-21', 'Parcela 1', 'Fuerte', 10, (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego'));
```

**Resultado:** error `violates check constraint "trabajos_variedad_check"`
(código `23514`). La base de datos **rechaza** una variedad que no está en la lista (en la v2: Hass, Bacon, Naranjo y Limonero),
aunque alguien se salte el formulario del frontend.