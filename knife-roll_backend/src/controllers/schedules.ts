import express from 'express'
import { validateInput } from '../utils/middleware'
import { CreateScheduleSchema, CreateShiftSchema, UpdateScheduleSchema } from '../utils/schemas'
import { z } from 'zod'
import { scheduleService } from '../services/scheduleService'
import { asyncHandler } from '../utils/asyncHandler'

const dateQuerySchema = z.object({ startDate: z.iso.date() })
const scheduleStartDateSchema = z.object({ scheduleStartDate: z.iso.date() })
const scheduleIdParamSchema = z.object({ id: z.coerce.number().int().positive() })

export const schedulesRouter = express.Router()

schedulesRouter.get('/', asyncHandler(async (_req, res) => {
    const schedules = await scheduleService.list()
    res.json(schedules)
}))

schedulesRouter.get('/search', asyncHandler(async (req, res) => {
    const { startDate } = dateQuerySchema.parse(req.query)
    const schedules = await scheduleService.searchByDate(startDate)
    res.json(schedules)
}))

schedulesRouter.post('/', validateInput(CreateScheduleSchema), asyncHandler(async (req, res) => {
    const schedule = await scheduleService.create(req.body)
    res.status(201).json(schedule)
}))

schedulesRouter.post('/:scheduleStartDate/shifts', validateInput(CreateShiftSchema), asyncHandler(async (req, res) => {
    const { scheduleStartDate } = scheduleStartDateSchema.parse(req.params)
    const shift = await scheduleService.createShift(scheduleStartDate, req.body)
    res.status(201).json(shift)
}))

schedulesRouter.get('/:id', asyncHandler(async (req, res) => {
    const { id } = scheduleIdParamSchema.parse(req.params)
    const schedule = await scheduleService.getById(id)
    res.json(schedule)
}))

schedulesRouter.patch('/:id', validateInput(UpdateScheduleSchema), asyncHandler(async (req, res) => {
    const { id } = scheduleIdParamSchema.parse(req.params)
    const schedule = await scheduleService.update(id, req.body)
    res.json(schedule)
}))

schedulesRouter.delete('/:id', asyncHandler(async (req, res) => {
    const { id } = scheduleIdParamSchema.parse(req.params)
    await scheduleService.remove(id, req.query.confirm === 'true')
    res.status(204).end()
}))
