import express, { Response, Request } from 'express'
import { z } from 'zod'
import { prisma } from '../utils/db'
import { AppError } from '../utils/middleware'

const shiftIdSchema = z.object({
    id: z.coerce.number().int().positive(),
})

export const meRouter = express.Router()

meRouter.get('/', async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: { id: true, name: true, email: true, admin: true, basePayRate: true, createdAt: true, mustChangePassword: true },
    })

    if (!user) {
        throw new AppError(404, 'user not found')
    }

    res.json(user)
})

meRouter.get('/shifts', async (req: Request, res: Response) => {
    const userId = req.user!.id
    const { mine, status, station, from, to } = req.query

    const mineFilter = mine === 'true' || mine === undefined
    const orClause: Array<{ userId: number } | { status: 'available' }> = mineFilter
        ? [{ userId }, { status: 'available' }]
        : [{ status: 'available' }]

    const dateFilter: { gte?: Date; lte?: Date } = {}
    if (from) dateFilter.gte = new Date(from as string)
    if (to) dateFilter.lte = new Date(to as string)

    const shifts = await prisma.shift.findMany({
        where: {
            OR: orClause,
            ...(status ? { status: status as 'available' | 'assigned' | 'pending' } : {}),
            ...(station ? { stationName: station as string } : {}),
            ...(from || to ? { date: dateFilter } : {}),
        },
        include: { schedule: true, station: true },
        orderBy: { date: 'asc' },
    })

    res.json(shifts)
})

meRouter.post('/shifts/:id/pickup', async (req: Request, res: Response) => {
    const parsed = shiftIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const userId = req.user!.id

    const shift = await prisma.shift.findUnique({ where: { id } })
    if (!shift) {
        throw new AppError(404, 'shift not found')
    }

    if (shift.status !== 'available') {
        throw new AppError(409, 'Shift is not available')
    }

    const SHIFT_HOURS = 4
    const assignedShifts = await prisma.shift.findMany({
        where: { userId, status: 'assigned' },
        select: { id: true },
    })

    const totalAssignedHours = assignedShifts.length * SHIFT_HOURS
    const newTotal = totalAssignedHours + SHIFT_HOURS

    const newStatus = newTotal > 40 ? 'pending' : 'assigned'
    const pendingType = newTotal > 40 ? 'pickup' : null

    const updated = await prisma.shift.update({
        where: { id },
        data: { userId, status: newStatus, pendingType },
    })

    res.json(updated)
})

meRouter.post('/shifts/:id/drop', async (req: Request, res: Response) => {
    const parsed = shiftIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const userId = req.user!.id

    const shift = await prisma.shift.findUnique({ where: { id } })
    if (!shift) {
        throw new AppError(404, 'shift not found')
    }

    if (shift.status !== 'assigned') {
        throw new AppError(409, 'Shift must be assigned to drop')
    }

    if (shift.userId !== userId) {
        throw new AppError(403, 'Shift does not belong to you')
    }

    const updated = await prisma.shift.update({
        where: { id },
        data: { status: 'pending', pendingType: 'drop' },
    })

    res.json(updated)
})