import express, { Response, Request } from 'express'
import { LoginSchema } from '../utils/schemas'
import { validateInput, tokenExtractor, userExtractor } from '../utils/middleware'
import { prisma } from '../utils/db'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { AppError } from '../utils/middleware'
import { config } from '../utils/config'

export const authRouter = express.Router()

authRouter.post('/login', validateInput(LoginSchema), async (req: Request, res: Response) => {
    const { email, password } = req.body
    const user = await prisma.user.findUnique({
        where: {
            email
        }
    })

    if (!user) {
        throw new AppError(401, 'invalid email or password')
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
        throw new AppError(401, 'invalid email or password')
    }

    if (user.mustChangePassword) {
        req.log.debug('implement redirect for password change')
    }

    const payload = { id: user.id, email: user.email, admin: user.admin }

    const token = jwt.sign(payload, config.JWT_SECRET!, {
        expiresIn: '60min'
    })

    const refreshToken = jwt.sign(payload, config.JWT_SECRET!, {
        expiresIn: '7d'
    })

    res.json({
        token, refreshToken, mustChangePassword: user.mustChangePassword, user: {
            id: user.id,
            email: user.email,
            name: user.name,
            admin: user.admin,
        }
    })
})

authRouter.post('/refresh', tokenExtractor, userExtractor, async (req: Request, res: Response) => {
    const payload = { id: req.user!.id, email: req.user!.email, admin: req.user!.admin }

    const token = jwt.sign(payload, config.JWT_SECRET!, {
        expiresIn: '60min'
    })

    const refreshToken = jwt.sign(payload, config.JWT_SECRET!, {
        expiresIn: '7d'
    })

    res.json({ token, refreshToken })
})
