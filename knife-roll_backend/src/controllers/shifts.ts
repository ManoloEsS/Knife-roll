import express, { Response, Request } from 'express'
import { prisma } from '../utils/db'
import { validateInput } from '../utils/middleware'
import { UpdateShiftSchema } from '../utils/schemas'
import { z } from 'zod'
import { AppError } from '../utils/middleware'

const shiftIdSchema = z.object({
    id: z.coerce.number().int().positive(),
})

export const shiftsRouter = express.Router()

shiftsRouter.patch('/:id', validateInput(UpdateShiftSchema), async (req: Request, res: Response) => {
    const parsed = shiftIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const existing = await prisma.shift.findUnique({ where: { id } })
    if (!existing) {
        throw new AppError(404, 'shift not found')
    }

    const updateData: Record<string, unknown> = {}
    if (req.body.userId !== undefined) updateData.userId = req.body.userId
    if (req.body.status !== undefined) updateData.status = req.body.status
    if (req.body.incentive !== undefined) updateData.incentive = req.body.incentive

    const updated = await prisma.shift.update({
        where: { id },
        data: updateData,
    })

    res.json(updated)
})

shiftsRouter.delete('/:id', async (req: Request, res: Response) => {
    const parsed = shiftIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const existing = await prisma.shift.findUnique({ where: { id } })
    if (!existing) {
        throw new AppError(404, 'shift not found')
    }

    await prisma.shift.delete({ where: { id } })
    res.status(204).end()
})
