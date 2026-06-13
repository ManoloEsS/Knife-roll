import express from 'express'
import { validateInput } from '../utils/middleware'
import { UpdateShiftSchema } from '../utils/schemas'
import { z } from 'zod'
import { shiftService } from '../services/shiftService'
import { asyncHandler } from '../utils/asyncHandler'

const shiftIdSchema = z.object({ id: z.coerce.number().int().positive() })

export const shiftsRouter = express.Router()

shiftsRouter.patch('/:id', validateInput(UpdateShiftSchema), asyncHandler(async (req, res) => {
    const { id } = shiftIdSchema.parse(req.params)
    const shift = await shiftService.update(id, req.body)
    res.json(shift)
}))

shiftsRouter.delete('/:id', asyncHandler(async (req, res) => {
    const { id } = shiftIdSchema.parse(req.params)
    await shiftService.remove(id)
    res.status(204).end()
}))
