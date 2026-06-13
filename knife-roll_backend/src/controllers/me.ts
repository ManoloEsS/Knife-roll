import express from 'express'
import { z } from 'zod'
import { userService } from '../services/userService'
import { shiftService } from '../services/shiftService'
import { asyncHandler } from '../utils/asyncHandler'

const shiftIdSchema = z.object({ id: z.coerce.number().int().positive() })

export const meRouter = express.Router()

meRouter.get('/', asyncHandler(async (req, res) => {
    const profile = await userService.getProfile(req.user!.id)
    res.json(profile)
}))

meRouter.get('/shifts', asyncHandler(async (req, res) => {
    const shifts = await shiftService.listForUser(req.user!.id, {
        mine: req.query.mine as string,
        status: req.query.status as string,
        station: req.query.station as string,
        from: req.query.from as string,
        to: req.query.to as string,
    })
    res.json(shifts)
}))

meRouter.post('/shifts/:id/pickup', asyncHandler(async (req, res) => {
    const { id } = shiftIdSchema.parse(req.params)
    const shift = await shiftService.pickUp(id, req.user!.id)
    res.json(shift)
}))

meRouter.post('/shifts/:id/drop', asyncHandler(async (req, res) => {
    const { id } = shiftIdSchema.parse(req.params)
    const shift = await shiftService.drop(id, req.user!.id)
    res.json(shift)
}))
