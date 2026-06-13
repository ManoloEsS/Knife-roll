import express from 'express'
import { LoginSchema } from '../utils/schemas'
import { validateInput } from '../utils/middleware'
import { authService } from '../services/authService'
import { asyncHandler } from '../utils/asyncHandler'

export const authRouter = express.Router()

authRouter.post('/login', validateInput(LoginSchema), asyncHandler(async (req, res) => {
    const { email, password } = req.body
    const result = await authService.login(email, password)
    res.json(result)
}))

authRouter.post('/refresh', asyncHandler(async (req, res) => {
    const result = await authService.refresh(req.user!)
    res.json(result)
}))
