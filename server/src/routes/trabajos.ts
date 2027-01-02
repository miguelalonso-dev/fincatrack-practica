import { Router } from 'express'
import {
  listarTrabajos,
  nuevoTrabajo,
  editarTrabajo,
  eliminarTrabajo,
} from '../controllers/trabajosController.js'
import { exigirSesion } from '../middleware/exigirSesion.js'

// Route: solo dice qué URL y qué método van a qué función del controller
export const trabajosRouter = Router()

// Leer es público. Para escribir hay que iniciar sesión: exigirSesion se ejecuta antes que el controller
trabajosRouter.get('/', listarTrabajos) // GET    /api/trabajos
trabajosRouter.post('/', exigirSesion, nuevoTrabajo) // POST   /api/trabajos
trabajosRouter.put('/:id', exigirSesion, editarTrabajo) // PUT    /api/trabajos/:id
trabajosRouter.delete('/:id', exigirSesion, eliminarTrabajo) // DELETE /api/trabajos/:id