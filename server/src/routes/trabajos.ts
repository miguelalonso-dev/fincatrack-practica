import { Router } from 'express'
import {
  listarTrabajos,
  nuevoTrabajo,
  editarTrabajo,
  eliminarTrabajo,
} from '../controllers/trabajosController.js'

// Route: solo dice qué URL y qué método van a qué función del controller
export const trabajosRouter = Router()

trabajosRouter.get('/', listarTrabajos) // GET    /api/trabajos
trabajosRouter.post('/', nuevoTrabajo) // POST   /api/trabajos
trabajosRouter.put('/:id', editarTrabajo) // PUT    /api/trabajos/:id
trabajosRouter.delete('/:id', eliminarTrabajo) // DELETE /api/trabajos/:id