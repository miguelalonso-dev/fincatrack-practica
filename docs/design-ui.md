# Diseño de la interfaz (UI)

Este documento explica las decisiones de diseño del frontend de FincaTrack:
colores, iconos, animaciones, filtros, gráfico y adaptación a pantallas.

## 1. Objetivo

Que la app se entienda **de un vistazo**: qué trabajo es, de qué variedad,
cuánto ha costado y en qué mes se gastó más. Todo con **Tailwind CSS**,
sin librerías de componentes ni de gráficos.

## 2. Icono y color por tipo de trabajo

Cada tipo tiene un icono y un color de borde. Están en un único sitio,
`client/src/utils/estiloTipo.ts`, para no repetirlos en cada componente.

| Tipo        | Icono | Color   |
|-------------|-------|---------|
| Riego       | 💧    | Azul    |
| Abonado     | 🌱    | Lima    |
| Poda        | ✂️    | Naranja |
| Tratamiento | 🧪    | Morado  |
| Recolección | 🥑    | Verde   |
| Otro        | 📝    | Gris    |

- `ESTILO_TIPO` es un `Record<TipoTrabajo, ...>`: si añado un tipo nuevo y
  no le pongo estilo, TypeScript da error.
- Las clases de Tailwind están **escritas enteras** (`border-l-sky-500`),
  porque Tailwind solo genera las clases que encuentra en el código.
- El icono lleva `aria-hidden="true"`: el lector de pantalla lee el nombre
  del tipo, no el emoji.

## 3. Animaciones

- **Aparecer**: las tarjetas entran con una animación suave (opacidad y un
  pequeño desplazamiento). Está definida en `index.css` con `@theme` y
  `@keyframes aparecer`.
- **Hover**: al pasar el ratón, la tarjeta sube un poco y gana sombra.
- **Gráfico**: las barras cambian de ancho despacio al filtrar
  (`transition-all duration-500`).
- Uso `motion-safe:` para respetar a quien tiene activada la opción
  «reducir movimiento» en su sistema.

## 4. Filtros

Componente `FiltrosTrabajos.tsx`, con dos filas de botones y una lista: **variedad**
(Todas, Hass, Bacon, Naranjo, Limonero) , **tipo** (Todos y los 6 tipos)
y **parcela** (una lista desplegable, porque puede haber muchas).

- El estado de los filtros vive en `InicioPage`. El componente solo los
  enseña y avisa cuando cambian (datos por props, avisos por funciones).
- La lista filtrada se calcula con `useMemo` (estado derivado): no se
  guarda, se calcula a partir de los trabajos y los filtros.
- Los dos resúmenes, el gráfico y la lista reciben los **mismos trabajos
  filtrados**, así que cambian todos a la vez.
- Los botones usan `aria-pressed` para indicar cuál está activo.
- Si los filtros dejan la lista vacía, aparece un aviso con el botón
  **Quitar filtros**.

## 5. Gráfico de gasto por mes

Componente `GraficoGastos.tsx`, hecho solo con `div` y Tailwind.

- Agrupa el gasto por mes con `fecha.slice(0, 7)` (`2026-12-15` → `2026-12`).
- El mes con más gasto ocupa la barra entera; el resto, su parte
  proporcional: `total / máximo × 100 %`.
- El ancho va en `style`, porque es un número que cambia con los datos.
- El nombre del mes se escribe en español con `toLocaleDateString('es-ES')`.
- **Por qué sin librería**: para unas barras sencillas no hace falta
  Recharts ni Chart.js; la app pesa menos y entiendo todo el código.

## 6. Adaptación a pantallas (responsive)

| Pantalla             | Lista de trabajos | Resumen                          |
|----------------------|-------------------|----------------------------------|
| Móvil                | 1 columna         | Total arriba y Hass/Bacon debajo |
| Tablet (`sm:`)       | 1 columna         | 3 cajas en fila                  |
| Ordenador (`lg:`)    | 2 columnas        | 3 cajas en fila                  |

- El contenido tiene un ancho máximo de `max-w-5xl` y está centrado.
- Lo he comprobado con las herramientas de Chrome (F12 → modo dispositivo)
  en un Samsung Galaxy A55 (360 × 800).

## 7. Detalles cuidados

- «1 trabajo» en singular y «2 trabajos» en plural.
- Importes en formato español: `1.234,50 €`.
- El gasto se calcula solo con **horas × precio por hora**, y el precio se
  rellena con la tarifa que cada empresa pone en la página **Tarifas**.