import express, { Response, Request } from 'express'
import { prisma } from '../utils/db'
import { validateInput } from '../utils/middleware'
import { CreateUserSchema, ChangePasswordSchema, UpdateUserSchema } from '../utils/schemas'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { AppError } from '../utils/middleware'

const userIdSchema = z.object({
    id: z.coerce.number().int().positive(),
})
export const usersRouter = express.Router()


usersRouter.get('/', async (_req: Request, res: Response) => {
    const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, admin: true, basePayRate: true }
    })

    res.json(users)
})

usersRouter.get('/:id', async (req: Request, res: Response) => {
    const parsed = userIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, name: true, email: true, admin: true, basePayRate: true }
    })

    if (!user) {
        throw new AppError(404, 'user not found')
    }

    res.json(user)
})

usersRouter.post('/', validateInput(CreateUserSchema), async (req: Request, res: Response) => {
    const defaultPassword = process.env.DEFAULT_PASSWORD
    if (!defaultPassword) {
        throw new AppError(500, 'default password not configured')
    }
    const defaultPassHash = await bcrypt.hash(defaultPassword, 12)

    const { name, email, admin, basePayRate } = req.body
    const user = await prisma.user.create({
        data: {
            name,
            email,
            admin,
            password: defaultPassHash,
            basePayRate: basePayRate ?? null,
        },
    })
    const { password: _password, ...userWithoutPassword } = user

    res.status(201).json(userWithoutPassword)
})

usersRouter.post('/:id/password', validateInput(ChangePasswordSchema), async (req: Request, res: Response) => {
    const parsed = userIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    if (req.user?.id !== id) {
        throw new AppError(403, 'Can only change your own password')
    }

    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) {
        throw new AppError(404, 'user not found')
    }

    const match = await bcrypt.compare(req.body.currentPassword, user.password)
    if (!match) {
        throw new AppError(401, 'Current password is incorrect')
    }

    const newHash = await bcrypt.hash(req.body.newPassword, 12)
    await prisma.user.update({
        where: { id },
        data: { password: newHash, mustChangePassword: false },
    })

    res.status(204).end()
})

usersRouter.patch('/:id', validateInput(UpdateUserSchema), async (req: Request, res: Response) => {
    const parsed = userIdSchema.safeParse(req.params)
    if (!parsed.success) {
        return res.status(400).json({ error: z.treeifyError(parsed.error) })
    }

    const { id } = parsed.data
    const existing = await prisma.user.findUnique({ where: { id } })
    if (!existing) {
        throw new AppError(404, 'user not found')
    }

    const updateData: Record<string, unknown> = {}
    if (req.body.email !== undefined) updateData.email = req.body.email
    if (req.body.name !== undefined) updateData.name = req.body.name
    if (req.body.admin !== undefined) updateData.admin = req.body.admin
    if (req.body.basePayRate !== undefined) updateData.basePayRate = req.body.basePayRate

    const updated = await prisma.user.update({
        where: { id },
        data: updateData,
        select: { id: true, name: true, email: true, admin: true, basePayRate: true },
    })

    res.json(updated)
})

