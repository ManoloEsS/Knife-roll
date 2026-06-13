import express from 'express'
import { validateInput } from '../utils/middleware'
import { CreateStationSchema, UpdateStationSchema } from '../utils/schemas'
import { z } from 'zod'
import { stationService } from '../services/stationService'
import { asyncHandler } from '../utils/asyncHandler'

const stationIdSchema = z.object({ id: z.coerce.number().int().positive() })

export const stationsRouter = express.Router()

stationsRouter.get('/', asyncHandler(async (_req, res) => {
    const stations = await stationService.list()
    res.json(stations)
}))

stationsRouter.post('/', validateInput(CreateStationSchema), asyncHandler(async (req, res) => {
    const station = await stationService.create(req.body.name)
    res.status(201).json(station)
}))

stationsRouter.patch('/:id', asyncHandler(async (req, res) => {
    const { id } = stationIdSchema.parse(req.params)
    const { name } = UpdateStationSchema.parse(req.body)
    const station = await stationService.update(id, name)
    res.json(station)
}))

stationsRouter.delete('/:id', asyncHandler(async (req, res) => {
    const { id } = stationIdSchema.parse(req.params)
    await stationService.remove(id)
    res.status(204).end()
}))
