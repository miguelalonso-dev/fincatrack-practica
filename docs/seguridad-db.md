# Seguridad de la base de datos

Medidas para proteger la base de datos de FincaTrack y los datos que guarda.

## 1. La cadena de conexión es secreta

La cadena de conexión (`DATABASE_URL`) tiene el usuario y la **contraseña** de la base
de datos. Quien la tenga puede leer, cambiar o borrar todos los datos.

- Se guarda en un archivo **`.env`**, que está en el `.gitignore`: **nunca se sube a GitHub**.
- En el código se lee con `process.env.DATABASE_URL`; nunca se escribe a mano.
- En Vercel se pone como **variable de entorno** en la configuración del proyecto.
- Solo la usa el **servidor**. El frontend no la conoce: corre en el navegador y
  cualquiera podría verla.
- No sale en capturas de pantalla ni en mensajes.
- Si alguna vez se filtra, se cambia la contraseña en Neon con **Reset password** y se
  actualiza el `.env`.

Para comprobar que Git ignora el archivo:

```powershell
git check-ignore -v .env
```

Si responde con la línea del `.gitignore`, el `.env` está protegido.

## 2. Consultas parametrizadas (contra la inyección SQL)

La **inyección SQL** es un ataque en el que alguien escribe código SQL en un campo del
formulario para que la base de datos lo ejecute.

**Mal**: juntar el texto del usuario con la consulta.

```ts
// ❌ Si parcela vale  '; DROP TABLE trabajos; --  se borra la tabla
sql(`SELECT * FROM trabajos WHERE parcela = '${parcela}'`)
```

**Bien**: pasar los datos como **parámetros**. El driver los envía por separado y la
base de datos los trata siempre como **datos**, nunca como código.

```ts
// ✅ La consulta y los datos viajan por separado
sql.query('SELECT * FROM trabajos WHERE parcela = $1', [parcela])
```

En el servidor, **todas** las consultas con datos del usuario son parametrizadas
(`$1`, `$2`…).

## 3. La base de datos se protege sola (restricciones)

Aunque alguien se salte el formulario del frontend y llame al servidor directamente,
la base de datos rechaza los datos incorrectos:

| Restricción        | Qué impide                                                  |
|--------------------|-------------------------------------------------------------|
| `NOT NULL`         | Guardar un trabajo sin fecha, parcela, variedad o gasto     |
| `CHECK` variedad   | Una variedad que no sea Hass, Bacon, Naranjo o Limonero     |
| `CHECK` gasto      | Gastos, horas o precios negativos                           |
| `UNIQUE` nombre    | Dos tipos de trabajo con el mismo nombre                    |
| `REFERENCES`       | Un trabajo con un tipo o una parcela que no existen         |
| `ON DELETE RESTRICT` | Borrar una parcela que tiene trabajos                     |
| `UNIQUE` parcela y usuario | Dos iguales, aunque cambien las mayúsculas          |

Lo comprobé intentando guardar la variedad «Fuerte»: la base de datos devolvió el error
`23514` (*check_violation*) y no guardó nada.

## 4. Validar también en el servidor

El frontend valida el formulario, pero eso **no basta**: cualquiera puede enviar
peticiones al servidor sin usar la web. Por eso el servidor comprueba los datos antes
de guardarlos y responde con un error `400` si algo está mal. Las restricciones de la
base de datos son la **última barrera**.

## 5. Conexión cifrada

Neon solo acepta conexiones cifradas con **SSL/TLS** (`sslmode=require` en la cadena de
conexión). Así nadie puede leer los datos mientras viajan por internet.

## 6. Errores sin detalles internos

Si una consulta falla, el servidor guarda el error completo en su consola, pero al
usuario le responde con un mensaje general (por ejemplo, «No se pudo guardar el
trabajo»). Así no se enseñan nombres de tablas ni detalles que ayuden a un atacante.

## 7. Copias y recuperación

- Neon guarda un **historial** de los cambios (6 horas en el plan gratuito): se puede
  volver a un momento anterior desde **Backup & Restore**.
- Las **ramas** (*branches*) permiten probar cambios en una copia sin tocar los datos
  de `production`.
- Los archivos `sql/schema.sql` y `sql/seed.sql` permiten crear la base de datos desde
  cero en cualquier momento.

## 8. Resumen

| Riesgo                                   | Medida                                        |
|------------------------------------------|-----------------------------------------------|
| Que se filtre la contraseña              | `.env` en `.gitignore` y variables en Vercel  |
| Que alguien vea la tabla `usuarios`       | Solo hay hashes con sal, no contraseñas       |
| Inyección SQL                            | Consultas parametrizadas (`$1`, `$2`…)        |
| Datos incorrectos                        | Validación en servidor + restricciones SQL    |
| Que lean los datos por el camino         | Conexión cifrada con SSL                      |
| Dar pistas a un atacante                 | Mensajes de error generales                   |
| Perder datos                             | Historial de Neon y scripts SQL en Git        |