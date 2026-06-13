import express from 'express'
import { validateInput } from '../utils/middleware'
import { CreateUserSchema, ChangePasswordSchema, UpdateUserSchema } from '../utils/schemas'
import { z } from 'zod'
import { userService } from '../services/userService'
import { asyncHandler } from '../utils/asyncHandler'

const userIdSchema = z.object({ id: z.coerce.number().int().positive() })

export const usersRouter = express.Router()

usersRouter.get('/', asyncHandler(async (_req, res) => {
    const users = await userService.list()
    res.json(users)
}))

usersRouter.get('/:id', asyncHandler(async (req, res) => {
    const { id } = userIdSchema.parse(req.params)
    const user = await userService.getById(id)
    res.json(user)
}))

usersRouter.post('/', validateInput(CreateUserSchema), asyncHandler(async (req, res) => {
    const user = await userService.create(req.body)
    res.status(201).json(user)
}))

usersRouter.post('/:id/password', validateInput(ChangePasswordSchema), asyncHandler(async (req, res) => {
    const { id } = userIdSchema.parse(req.params)
    await userService.changePassword(id, req.user!.id, req.body.currentPassword, req.body.newPassword)
    res.status(204).end()
}))

usersRouter.patch('/:id', validateInput(UpdateUserSchema), asyncHandler(async (req, res) => {
    const { id } = userIdSchema.parse(req.params)
    const user = await userService.update(id, req.body)
    res.json(user)
}))
