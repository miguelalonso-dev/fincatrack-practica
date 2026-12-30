-- FincaTrack: datos de ejemplo para probar
-- Ejecutar después de schema.sql

-- Tipos de trabajo con su tarifa por hora (€/h)
INSERT INTO tipos_trabajo (nombre, descripcion, precio_hora) VALUES
  ('Riego', 'Riego de las parcelas', 6),
  ('Abonado', 'Abonado de los árboles', 6),
  ('Poda', 'Poda y tala de ramas', 15),
  ('Tratamiento', 'Tratamientos contra plagas', 13),
  ('Recolección', 'Recogida de aguacates', 10),
  ('Otro', 'Otros trabajos', NULL);

-- Trabajos de ejemplo. El tipo se busca por su nombre (subconsulta)
INSERT INTO trabajos (fecha, parcela, variedad, descripcion, horas, precio_hora, gasto, tipo_id) VALUES
  ('2026-11-20', 'Parcela 5', 'Hass', 'Recogida de aguacates Hass', 2, 10, 20,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Recolección')),
  ('2026-12-10', 'Parcela 1', 'Hass', 'Poda de las copas', 4, 15, 60,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Poda')),
  ('2026-12-15', 'Parcela 1', 'Hass', 'Riego de los Hass', 5, 6, 30,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego')),
  ('2026-12-16', 'Parcela 2', 'Bacon', 'Riego de los Bacon', NULL, NULL, 25,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego')),
  ('2026-12-18', 'Parcela 2', 'Bacon', 'Tratamiento contra la araña roja', 3, 13, 39,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Tratamiento')),
  ('2026-12-20', 'Parcela 1', 'Hass', 'Poda después de la recogida', 6, 15, 90,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Poda'));

-- v2: trabajos de los 2 naranjos y el limonero
INSERT INTO trabajos (fecha, parcela, variedad, descripcion, horas, precio_hora, gasto, tipo_id) VALUES
  ('2026-12-22', 'Huerto', 'Naranjo', 'Riego de los 2 naranjos', 1, 6, 6,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego')),
  ('2026-12-23', 'Huerto', 'Limonero', 'Abonado del limonero', 1, 6, 6,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Abonado')),
  ('2026-12-26', 'Huerto', 'Naranjo', 'Poda de los naranjos', 2, 15, 30,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Poda'));