-- FincaTrack: esquema de la base de datos (PostgreSQL en Neon)
-- Se puede ejecutar varias veces: primero borra las tablas si existen

DROP TABLE IF EXISTS trabajos;
DROP TABLE IF EXISTS tipos_trabajo;
DROP TABLE IF EXISTS parcelas;
DROP TABLE IF EXISTS sesiones;
DROP TABLE IF EXISTS intentos_login;
DROP TABLE IF EXISTS usuarios;

-- Tipos de trabajo (Riego, Poda...) con su tarifa por hora
CREATE TABLE tipos_trabajo (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      VARCHAR(50) NOT NULL UNIQUE,
  descripcion TEXT,
  precio_hora NUMERIC(8, 2) CHECK (precio_hora >= 0)
);

-- Parcelas (bancales) de la finca. Cada parcela tiene sus trabajos
CREATE TABLE parcelas (
  id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(50) NOT NULL
);

-- No puede haber dos con el mismo nombre, aunque cambien las mayúsculas
CREATE UNIQUE INDEX idx_parcelas_nombre ON parcelas (LOWER(nombre));

-- Trabajos apuntados en la finca. Cada uno es de un tipo (tipo_id) y de una parcela (parcela_id)
CREATE TABLE trabajos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha       DATE NOT NULL,
  variedad    VARCHAR(10) NOT NULL CHECK (variedad IN ('Hass', 'Bacon', 'Naranjo', 'Limonero')),
  descripcion TEXT NOT NULL DEFAULT '',
  horas       NUMERIC(5, 2) CHECK (horas > 0),
  precio_hora NUMERIC(8, 2) CHECK (precio_hora >= 0),
  gasto       NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (gasto >= 0),
  tipo_id     UUID NOT NULL REFERENCES tipos_trabajo (id),
  parcela_id  UUID NOT NULL REFERENCES parcelas (id) ON DELETE RESTRICT,
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices: para buscar rápido por tipo, por parcela y por fecha
CREATE INDEX idx_trabajos_tipo_id ON trabajos (tipo_id);
CREATE INDEX idx_trabajos_parcela_id ON trabajos (parcela_id);
CREATE INDEX idx_trabajos_fecha ON trabajos (fecha);

-- Personas que pueden apuntar trabajos. La contraseña nunca se guarda: solo su hash
CREATE TABLE usuarios (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre     VARCHAR(30) NOT NULL,
  clave_hash TEXT NOT NULL,
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_usuarios_nombre ON usuarios (LOWER(nombre));

-- Sesiones iniciadas. Se guarda el hash del token, no el token
CREATE TABLE sesiones (
  token_hash CHAR(64) PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
  caduca     TIMESTAMPTZ NOT NULL
);

-- Intentos de entrar, para bloquear a quien pruebe contraseñas
CREATE TABLE intentos_login (
  id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  origen  CHAR(64) NOT NULL,
  momento TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_intentos_origen ON intentos_login (origen, momento);