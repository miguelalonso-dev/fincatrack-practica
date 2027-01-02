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

-- Parcelas de la finca
INSERT INTO parcelas (nombre) VALUES ('Parcela 1'), ('Parcela 2'), ('Parcela 5'), ('Huerto');

-- Trabajos de ejemplo. El tipo y la parcela se buscan por su nombre (subconsultas)
INSERT INTO trabajos (fecha, variedad, descripcion, horas, precio_hora, gasto, tipo_id, parcela_id) VALUES
  ('2026-11-20', 'Hass', 'Recogida de aguacates Hass', 2, 10, 20,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Recolección'),
   (SELECT id FROM parcelas WHERE nombre = 'Parcela 5')),
  ('2026-12-10', 'Hass', 'Poda de las copas', 4, 15, 60,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Poda'),
   (SELECT id FROM parcelas WHERE nombre = 'Parcela 1')),
  ('2026-12-15', 'Hass', 'Riego de los Hass', 5, 6, 30,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego'),
   (SELECT id FROM parcelas WHERE nombre = 'Parcela 1')),
  ('2026-12-16', 'Bacon', 'Riego de los Bacon', NULL, NULL, 25,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego'),
   (SELECT id FROM parcelas WHERE nombre = 'Parcela 2')),
  ('2026-12-18', 'Bacon', 'Tratamiento contra la araña roja', 3, 13, 39,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Tratamiento'),
   (SELECT id FROM parcelas WHERE nombre = 'Parcela 2')),
  ('2026-12-20', 'Hass', 'Poda después de la recogida', 6, 15, 90,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Poda'),
   (SELECT id FROM parcelas WHERE nombre = 'Parcela 1'));

-- v2: trabajos de los 2 naranjos y el limonero
INSERT INTO trabajos (fecha, variedad, descripcion, horas, precio_hora, gasto, tipo_id, parcela_id) VALUES
  ('2026-12-22', 'Naranjo', 'Riego de los 2 naranjos', 1, 6, 6,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Riego'),
   (SELECT id FROM parcelas WHERE nombre = 'Huerto')),
  ('2026-12-23', 'Limonero', 'Abonado del limonero', 1, 6, 6,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Abonado'),
   (SELECT id FROM parcelas WHERE nombre = 'Huerto')),
  ('2026-12-26', 'Naranjo', 'Poda de los naranjos', 2, 15, 30,
   (SELECT id FROM tipos_trabajo WHERE nombre = 'Poda'),
   (SELECT id FROM parcelas WHERE nombre = 'Huerto'));