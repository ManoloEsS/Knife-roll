import express, { Response, Request } from 'express'
import { prisma } from '../utils/db'
import { validateInput } from '../utils/middleware'
import { CreateScheduleSchema, CreateShiftSchema, UpdateScheduleSchema } from '../utils/schemas'
import { z } from 'zod'
import { AppError } from '../utils/middleware'

const dateQuerySchema = z.object({
    startDate: z.iso.date(),
})

const scheduleStartDateSchema = z.object({
    scheduleStartDate: z.iso.date(),
})

const scheduleIdParamSchema = z.object({
    id: z.coerce.number().int().positive(),
})

export const schedulesRouter = express.Router()

schedulesRouter.get('/', async (_req: Request, res: Response) => {
    const schedules = await prisma.schedule.findMany()

    res.json(schedules)
})

schedulesRouter.get('/search', async (req: Request, res: Response) => {
    const parsed = dateQuerySchema.safeParse(req.query)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { startDate } = parsed.data
    const startOfDay = new Date(startDate)
    const endOfDay = new Date(startOfDay)
    endOfDay.setDate(endOfDay.getDate() + 1)


    const schedules = await prisma.schedule.findMany({
        where: {
            startDate: {
                gte: startOfDay,
                lt: endOfDay,
            },
        },
    })

    res.json(schedules)
})

schedulesRouter.post('/', validateInput(CreateScheduleSchema), async (req: Request, res: Response) => {
    const { startDate, endDate, createdBy } = req.body

    const schedule = await prisma.schedule.create({
        data: {
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            createdBy,
        },
    })

    res.status(201).json(schedule)
})

schedulesRouter.post('/:scheduleStartDate/shifts', validateInput(CreateShiftSchema),
    async (req: Request, res: Response) => {
        const parsed = scheduleStartDateSchema.safeParse(req.params)
        if (!parsed.success) {
            return res.status(400).json({ error: z.treeifyError(parsed.error) })
        }

        const { scheduleStartDate } = parsed.data

        const startOfDay = new Date(scheduleStartDate)

        const schedule = await prisma.schedule.findUnique({
            where: {
                startDate: startOfDay,
            }
        })

        if (!schedule) {
            throw new AppError(404, 'schedule not found')
        }

        if (new Date(req.body.date) < schedule.startDate || new Date(req.body.date) > schedule.endDate) {
            throw new AppError(400, 'shift date must be within schedule date')
        }

        const shift = await prisma.shift.create({
            data: {
                shiftTime: req.body.shiftTime,
                date: new Date(req.body.date),
                stationName: req.body.stationName,
                incentive: req.body.incentive ?? null,
                userId: req.body.userId ?? null,
                status: req.body.status,
                scheduleId: schedule.id,
            }
        })

        res.status(201).json(shift)
    })

schedulesRouter.get('/:id', async (req: Request, res: Response) => {
    const parsed = scheduleIdParamSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const schedule = await prisma.schedule.findUnique({
        where: { id },
        include: { shifts: true },
    })

    if (!schedule) {
        throw new AppError(404, 'schedule not found')
    }

    res.json(schedule)
})

schedulesRouter.patch('/:id', validateInput(UpdateScheduleSchema), async (req: Request, res: Response) => {
    const parsed = scheduleIdParamSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const existing = await prisma.schedule.findUnique({ where: { id } })
    if (!existing) {
        throw new AppError(404, 'schedule not found')
    }

    if (req.body.startDate && !req.body.endDate && new Date(req.body.startDate) > existing.endDate) {
        throw new AppError(400, 'startDate must not exceed existing endDate')
    }
    if (req.body.endDate && !req.body.startDate && new Date(req.body.endDate) < existing.startDate) {
        throw new AppError(400, 'endDate must not be before existing startDate')
    }

    const data: Record<string, Date> = {}
    if (req.body.startDate) data.startDate = new Date(req.body.startDate)
    if (req.body.endDate) data.endDate = new Date(req.body.endDate)

    const updated = await prisma.schedule.update({
        where: { id },
        data,
    })

    res.json(updated)
})

schedulesRouter.delete('/:id', async (req: Request, res: Response) => {
    const parsed = scheduleIdParamSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const existing = await prisma.schedule.findUnique({
        where: { id },
        include: { shifts: { take: 1 } },
    })

    if (!existing) {
        throw new AppError(404, 'schedule not found')
    }

    const shiftCount = await prisma.shift.count({ where: { scheduleId: id } })
    if (shiftCount > 0 && req.query.confirm !== 'true') {
        return res.status(409).json({ error: 'Schedule has shifts', shiftCount })
    }

    await prisma.schedule.delete({ where: { id } })
    res.status(204).end()
})
