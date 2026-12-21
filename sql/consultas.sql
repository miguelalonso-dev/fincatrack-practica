-- FincaTrack: consultas de práctica
-- Se ejecutan de una en una en el SQL Editor de Neon

-- 1. Todos los trabajos con el nombre de su tipo (INNER JOIN), del más nuevo al más viejo
SELECT t.fecha, t.parcela, t.variedad, tt.nombre AS tipo, t.descripcion, t.gasto
FROM trabajos t
INNER JOIN tipos_trabajo tt ON t.tipo_id = tt.id
ORDER BY t.fecha DESC;

-- 2. Cuántos trabajos y cuánto gasto hay de cada tipo (GROUP BY + COUNT)
SELECT tt.nombre AS tipo, COUNT(t.id) AS num_trabajos, COALESCE(SUM(t.gasto), 0) AS gasto_total
FROM tipos_trabajo tt
LEFT JOIN trabajos t ON t.tipo_id = tt.id
GROUP BY tt.nombre
ORDER BY gasto_total DESC;

-- 3. Gasto por variedad (el resumen de la app)
SELECT variedad, COUNT(*) AS num_trabajos, SUM(gasto) AS gasto_total
FROM trabajos
GROUP BY variedad;

-- 4. Gasto por mes (el gráfico de la app)
SELECT TO_CHAR(fecha, 'YYYY-MM') AS mes, SUM(gasto) AS gasto_total
FROM trabajos
GROUP BY mes
ORDER BY mes;

-- 5. Apuntar un trabajo nuevo (INSERT)
INSERT INTO trabajos (fecha, parcela, variedad, descripcion, horas, precio_hora, gasto, tipo_id)
VALUES ('2026-12-21', 'Parcela 3', 'Bacon', 'Abonado de prueba', 2, 6, 12,
  (SELECT id FROM tipos_trabajo WHERE nombre = 'Abonado'));

-- 6. Cambiar la tarifa de la poda (UPDATE)
UPDATE tipos_trabajo SET precio_hora = 16 WHERE nombre = 'Poda';

-- 7. Borrar el trabajo de prueba (DELETE)
DELETE FROM trabajos WHERE descripcion = 'Abonado de prueba';

-- 8. Comprobar que el CHECK funciona: esto DEBE dar error (quita los -- para probarlo)
-- INSERT INTO trabajos (fecha, parcela, variedad, gasto, tipo_id)
-- VALUES ('2026-12-21', 'Parcela 1', 'Fuerte', 10, (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego'));