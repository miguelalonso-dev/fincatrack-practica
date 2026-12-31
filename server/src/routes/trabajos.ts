import { Router } from 'express'
import {
  listarTrabajos,
  nuevoTrabajo,
  editarTrabajo,
  eliminarTrabajo,
} from '../controllers/trabajosController.js'
import { exigirClave } from '../middleware/exigirClave.js'

// Route: solo dice qué URL y qué método van a qué función del controller
export const trabajosRouter = Router()

// Leer es público. Para escribir, exigirClave se ejecuta antes que el controller
trabajosRouter.get('/', listarTrabajos) // GET    /api/trabajos
trabajosRouter.post('/', exigirClave, nuevoTrabajo) // POST   /api/trabajos
trabajosRouter.put('/:id', exigirClave, editarTrabajo) // PUT    /api/trabajos/:id
trabajosRouter.delete('/:id', exigirClave, eliminarTrabajo) // DELETE /api/trabajos/:id