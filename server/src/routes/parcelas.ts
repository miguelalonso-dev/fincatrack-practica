import { Router } from 'express'
import { listarParcelas } from '../controllers/parcelasController.js'

export const parcelasRouter = Router()

// GET /api/parcelas
parcelasRouter.get('/', listarParcelas)
