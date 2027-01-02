-- FincaTrack: consultas de práctica
-- Se ejecutan de una en una en el SQL Editor de Neon

-- 1. Todos los trabajos con el nombre de su tipo y de su parcela (INNER JOIN), del más nuevo al más viejo
SELECT t.fecha, p.nombre AS parcela, t.variedad, tt.nombre AS tipo, t.descripcion, t.gasto
FROM trabajos t
INNER JOIN tipos_trabajo tt ON t.tipo_id = tt.id
INNER JOIN parcelas p ON t.parcela_id = p.id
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
INSERT INTO trabajos (fecha, variedad, descripcion, horas, precio_hora, gasto, tipo_id, parcela_id)
VALUES ('2026-12-21', 'Bacon', 'Abonado de prueba', 2, 6, 12,
  (SELECT id FROM tipos_trabajo WHERE nombre = 'Abonado'),
  (SELECT id FROM parcelas WHERE nombre = 'Parcela 2'));

-- 6. Cambiar la tarifa de la poda (UPDATE)
UPDATE tipos_trabajo SET precio_hora = 16 WHERE nombre = 'Poda';

-- 7. Borrar el trabajo de prueba (DELETE)
DELETE FROM trabajos WHERE descripcion = 'Abonado de prueba';

-- 8. Comprobar que el CHECK funciona: esto DEBE dar error (quita los -- para probarlo)
-- INSERT INTO trabajos (fecha, variedad, gasto, tipo_id, parcela_id)
-- VALUES ('2026-12-21', 'Fuerte', 10, (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego'),
--   (SELECT id FROM parcelas WHERE nombre = 'Parcela 1'));

-- 9. Cuántos trabajos de cada tipo hay en cada mes (el resumen del mes)
SELECT TO_CHAR(t.fecha, 'YYYY-MM') AS mes, tt.nombre AS tipo, COUNT(*) AS num_trabajos, SUM(t.gasto) AS gasto_total
FROM trabajos t
INNER JOIN tipos_trabajo tt ON t.tipo_id = tt.id
GROUP BY mes, tt.nombre
ORDER BY mes DESC, num_trabajos DESC;

-- 10. Trabajos de cada parcela, también las que no tienen ninguno (LEFT JOIN)
SELECT p.nombre, COUNT(t.id) AS num_trabajos
FROM parcelas p
LEFT JOIN trabajos t ON t.parcela_id = p.id
GROUP BY p.nombre
ORDER BY p.nombre;