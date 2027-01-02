-- FincaTrack: parcelas y usuarios, paso 1 de 2
-- Cambia una base de datos que ya tiene la v2, sin borrar nada.
-- La versión anterior de la app sigue leyendo bien después de este paso.
-- Se puede ejecutar varias veces.

-- Parcelas (bancales) de la finca
CREATE TABLE IF NOT EXISTS parcelas (
  id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(50) NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_parcelas_nombre ON parcelas (LOWER(nombre));

-- Una parcela por cada nombre que ya hay escrito en los trabajos
INSERT INTO parcelas (nombre)
SELECT DISTINCT ON (LOWER(TRIM(parcela))) TRIM(parcela)
FROM trabajos
WHERE parcela IS NOT NULL
ORDER BY LOWER(TRIM(parcela)), TRIM(parcela)
ON CONFLICT (LOWER(nombre)) DO NOTHING;

-- Cada trabajo apunta a su parcela
ALTER TABLE trabajos ADD COLUMN IF NOT EXISTS parcela_id UUID REFERENCES parcelas (id) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS idx_trabajos_parcela_id ON trabajos (parcela_id);
UPDATE trabajos t SET parcela_id = p.id
FROM parcelas p
WHERE t.parcela_id IS NULL AND LOWER(p.nombre) = LOWER(TRIM(t.parcela));

-- La versión nueva ya no escribe en la columna antigua
ALTER TABLE trabajos ALTER COLUMN parcela DROP NOT NULL;

-- Personas que pueden apuntar trabajos. La contraseña nunca se guarda: solo su hash
CREATE TABLE IF NOT EXISTS usuarios (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre     VARCHAR(30) NOT NULL,
  clave_hash TEXT NOT NULL,
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_nombre ON usuarios (LOWER(nombre));

-- Sesiones iniciadas. Se guarda el hash del token, no el token
CREATE TABLE IF NOT EXISTS sesiones (
  token_hash CHAR(64) PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
  caduca     TIMESTAMPTZ NOT NULL
);

-- Intentos de entrar, para bloquear a quien pruebe contraseñas
CREATE TABLE IF NOT EXISTS intentos_login (
  id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  origen  CHAR(64) NOT NULL,
  momento TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_intentos_origen ON intentos_login (origen, momento);
