-- FincaTrack: esquema de la base de datos (PostgreSQL en Neon)
-- Se puede ejecutar varias veces: primero borra las tablas si existen

DROP TABLE IF EXISTS trabajos;
DROP TABLE IF EXISTS tipos_trabajo;

-- Tipos de trabajo (Riego, Poda...) con su tarifa por hora
CREATE TABLE tipos_trabajo (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      VARCHAR(50) NOT NULL UNIQUE,
  descripcion TEXT,
  precio_hora NUMERIC(8, 2) CHECK (precio_hora >= 0)
);

-- Trabajos apuntados en la finca. Cada uno es de un tipo (tipo_id)
CREATE TABLE trabajos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha       DATE NOT NULL,
  parcela     VARCHAR(50) NOT NULL,
   variedad    VARCHAR(10) NOT NULL CHECK (variedad IN ('Hass', 'Bacon', 'Naranjo', 'Limonero')),
  descripcion TEXT NOT NULL DEFAULT '',
  horas       NUMERIC(5, 2) CHECK (horas > 0),
  precio_hora NUMERIC(8, 2) CHECK (precio_hora >= 0),
  gasto       NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (gasto >= 0),
  tipo_id     UUID NOT NULL REFERENCES tipos_trabajo (id),
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices: para buscar rápido por tipo y por fecha
CREATE INDEX idx_trabajos_tipo_id ON trabajos (tipo_id);
CREATE INDEX idx_trabajos_fecha ON trabajos (fecha);