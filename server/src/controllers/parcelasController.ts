import type { Request, Response } from 'express'
import { obtenerParcelas } from '../services/parcelasService.js'

// GET /api/parcelas
export async function listarParcelas(_req: Request, res: Response) {
  res.json(await obtenerParcelas())
}
