-- FincaTrack: parcelas y usuarios, paso 2 de 2
-- Se ejecuta cuando la versión nueva de la app ya está funcionando.

-- Por si la versión anterior guardó algún trabajo mientras se actualizaba la web
INSERT INTO parcelas (nombre)
SELECT DISTINCT ON (LOWER(TRIM(parcela))) TRIM(parcela)
FROM trabajos
WHERE parcela_id IS NULL
ORDER BY LOWER(TRIM(parcela)), TRIM(parcela)
ON CONFLICT (LOWER(nombre)) DO NOTHING;
UPDATE trabajos t SET parcela_id = p.id
FROM parcelas p
WHERE t.parcela_id IS NULL AND LOWER(p.nombre) = LOWER(TRIM(t.parcela));

-- Ahora la parcela es obligatoria y la columna de texto sobra
ALTER TABLE trabajos ALTER COLUMN parcela_id SET NOT NULL;
ALTER TABLE trabajos DROP COLUMN parcela;
