import express, { Response, Request } from 'express'
import { prisma } from '../utils/db'
import { validateInput } from '../utils/middleware'
import { CreateStationSchema, UpdateStationSchema } from '../utils/schemas'
import { AppError } from '../utils/middleware'
import { z } from 'zod'

const stationIdSchema = z.object({
    id: z.coerce.number().int().positive(),
})

export const stationsRouter = express.Router()

stationsRouter.get('/', async (_req: Request, res: Response) => {
    const stations = await prisma.station.findMany({
        include: { shifts: true },
    })

    res.json(stations)
})

stationsRouter.post('/', validateInput(CreateStationSchema), async (req: Request, res: Response) => {
    const { name } = req.body
    const station = await prisma.station.create({ data: { name } })
    res.status(201).json(station)
})

stationsRouter.patch('/:id', async (req: Request, res: Response) => {
    const parsed = stationIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const parsedBody = UpdateStationSchema.safeParse(req.body)
    if (!parsedBody.success) {
        return res.status(400).json({ error: z.treeifyError(parsedBody.error) })
    }

    const existing = await prisma.station.findUnique({ where: { id } })
    if (!existing) {
        throw new AppError(404, 'station not found')
    }

    const updated = await prisma.station.update({
        where: { id },
        data: { name: parsedBody.data.name },
    })

    res.json(updated)
})

stationsRouter.delete('/:id', async (req: Request, res: Response) => {
    const parsed = stationIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data

    const station = await prisma.station.findUnique({ where: { id } })
    if (!station) {
        throw new AppError(404, 'station not found')
    }

    await prisma.station.delete({ where: { id } })

    res.status(204).end()
})
