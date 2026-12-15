# Metodologías de desarrollo: Agile, Scrum y Kanban

## 1. ¿Qué es Agile?

Agile (ágil) es una **forma de trabajar** en el desarrollo de software. No es una herramienta ni un programa: es una manera de pensar.

La idea principal es **no planificarlo todo al principio** y luego hacerlo de golpe, sino trabajar en **partes pequeñas**, enseñar lo que se va haciendo y **cambiar el plan** si hace falta.

Nació en 2001 con el **Manifiesto Ágil**, que da más importancia a:

- Las **personas** y cómo hablan entre ellas, más que a los procesos y las herramientas.
- El **software que funciona**, más que la documentación exhaustiva.
- **Colaborar con el cliente**, más que negociar un contrato cerrado.
- **Adaptarse a los cambios**, más que seguir un plan al pie de la letra.

### Objetivo

Entregar **algo útil cuanto antes** y mejorarlo poco a poco con lo que opina el usuario. Así, si algo está mal, se descubre pronto y cuesta menos arreglarlo.

**Ejemplo con mi proyecto:** en vez de hacer FincaTrack con aguacates, naranjos, mangos y mantenimiento a la vez, primero hago una versión solo con aguacates (MVP), la uso y después añado lo demás.

## 2. ¿Qué es Scrum?

Scrum es una **forma concreta de aplicar Agile**. Organiza el trabajo en ciclos cortos llamados **sprints**.

### Roles

| Rol | Qué hace |
|---|---|
| **Product Owner** | Decide **qué** se hace y en qué orden. Representa al cliente y ordena el backlog. |
| **Scrum Master** | Ayuda a que el equipo siga Scrum y **quita los obstáculos** que le impiden avanzar. |
| **Developers (equipo de desarrollo)** | Hacen el trabajo: programan, prueban y entregan cada sprint. |

### Sprints

Un **sprint** es un periodo corto y fijo (normalmente de **1 a 4 semanas**). Al final de cada sprint tiene que haber algo **terminado y que funcione**.

### Backlog

- **Product Backlog:** la lista de **todo** lo que hay que hacer en el producto, ordenada por importancia.
- **Sprint Backlog:** las tareas que el equipo elige del Product Backlog para **este sprint**.

### Reuniones (eventos)

| Evento | Para qué |
|---|---|
| **Sprint Planning** | Al empezar el sprint: elegir qué se va a hacer. |
| **Daily Scrum** | Reunión diaria de unos 15 minutos: qué hice ayer, qué haré hoy y si tengo algún problema. |
| **Sprint Review** | Al final: **enseñar lo hecho** al cliente o a los interesados y recoger su opinión. |
| **Sprint Retrospective** | Al final: el equipo habla de **cómo ha trabajado** y qué puede mejorar. |

## 3. ¿Qué es Kanban?

Kanban es otra forma de aplicar Agile, basada en un **tablero visual** con columnas. Cada tarea es una **tarjeta** que se mueve de izquierda a derecha según avanza.

Ejemplo de tablero (el que uso en Trello):

| Backlog | Todo | In Progress | Review | Done |
|---|---|---|---|---|
| Ideas y tareas pendientes | Lo próximo que voy a hacer | Lo que estoy haciendo ahora | Hecho, falta revisarlo | Terminado |

Ideas clave de Kanban:

- **Ver el trabajo** de un vistazo: qué está pendiente, qué se está haciendo y qué está terminado.
- **Limitar el trabajo en curso (WIP):** no tener muchas tareas a medias a la vez. Es mejor terminar una antes de empezar otra.
- **Flujo continuo:** no hay sprints; las tareas entran y salen del tablero cuando hace falta.

**Ejemplo de la vida real:** es como tener en la finca una pizarra con los trabajos pendientes (podar, abonar, regar) e ir pasándolos a "hecho".

## 4. Diferencias entre Scrum y Kanban

| | **Scrum** | **Kanban** |
|---|---|---|
| **Tiempo** | Sprints de duración fija (1–4 semanas) | Flujo continuo, sin sprints |
| **Roles** | Product Owner, Scrum Master y Developers | No obliga a tener roles |
| **Reuniones** | Planning, Daily, Review y Retrospective | No obliga a tener reuniones fijas |
| **Cambios** | Mejor no cambiar el trabajo a mitad de sprint | Se pueden añadir o cambiar tareas en cualquier momento |
| **Cómo se mide** | Lo que se termina en cada sprint | Lo que tarda cada tarea en llegar a "Done" |
| **Herramienta típica** | Backlog y tablero del sprint | Tablero con columnas |

## 5. ¿Cuándo usar cada una?

**Scrum** es mejor cuando:

- Hay un **equipo** de varias personas.
- El proyecto se puede dividir en **entregas** cada pocas semanas.
- Hay un cliente que quiere **ver avances** de forma regular.
- Ejemplo: una empresa que desarrolla una app nueva para un cliente.

**Kanban** es mejor cuando:

- El trabajo llega **sin parar y es difícil de planificar** (soporte técnico, arreglo de errores, mantenimiento).
- Las **prioridades cambian** a menudo.
- Se trabaja **solo** o en un equipo pequeño.
- Ejemplo: un equipo de soporte informático que resuelve incidencias según llegan.

También se pueden **mezclar** (a veces se llama *Scrumban*): sprints de Scrum con un tablero de Kanban.

## 6. Cómo lo aplico en FincaTrack

Trabajo **solo**, así que uso una mezcla de las dos:

- **Kanban:** un tablero en **Trello** con las columnas `Backlog`, `Todo`, `In Progress`, `Review` y `Done`. Cada funcionalidad es una tarjeta con sus subtareas.
- **Idea de sprints (Scrum):** el proyecto está dividido en **entregas** (propuesta, frontend y backend). Cada entrega funciona como un sprint con algo terminado al final.
- **Review:** enseño cada entrega a mi tutor de prácticas, que hace de "cliente" y me da su opinión.
- **Retrospectiva:** al final del proyecto escribo lo que he aprendido en `docs/retrospective.md`.