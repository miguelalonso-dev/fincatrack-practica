import { Router } from 'express'
import { listarTipos } from '../controllers/tiposController.js'

// Route: solo dice qué URL va a qué función del controller
export const tiposRouter = Router()

// GET /api/tipos
tiposRouter.get('/', listarTipos)