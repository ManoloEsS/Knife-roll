import { prisma } from '../utils/db'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { config } from '../utils/config'
import { AuthError } from '../utils/errors'
import type { UserPayload } from '../types/express'

export const authService = {
    async login(email: string, password: string) {
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) throw new AuthError('Invalid email or password')

        const match = await bcrypt.compare(password, user.password)
        if (!match) throw new AuthError('Invalid email or password')

        const payload: UserPayload = { id: user.id, email: user.email, name: user.name ?? '', admin: user.admin }
        const token = jwt.sign(payload, config.JWT_SECRET!, { expiresIn: '60min' })
        const refreshToken = jwt.sign(payload, config.JWT_SECRET!, { expiresIn: '7d' })

        return {
            token,
            refreshToken,
            mustChangePassword: user.mustChangePassword,
            user: { id: user.id, email: user.email, name: user.name, admin: user.admin },
        }
    },

    async refresh(user: UserPayload) {
        const payload: UserPayload = { id: user.id, email: user.email, name: user.name, admin: user.admin }
        const token = jwt.sign(payload, config.JWT_SECRET!, { expiresIn: '60min' })
        const refreshToken = jwt.sign(payload, config.JWT_SECRET!, { expiresIn: '7d' })
        return { token, refreshToken }
    },
}
