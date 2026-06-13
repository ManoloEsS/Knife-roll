import { prisma } from '../utils/db'
import bcrypt from 'bcrypt'
import { NotFoundError, AuthError, ForbiddenError } from '../utils/errors'
import type { UserDTO, UserProfileDTO } from '../utils/dto'
import { toUserDTO } from '../utils/dto'

export const userService = {
    async list(): Promise<UserDTO[]> {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, admin: true, basePayRate: true },
        })
        return users as unknown as UserDTO[]
    },

    async getById(id: number): Promise<UserDTO> {
        const user = await prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, admin: true, basePayRate: true },
        })
        if (!user) throw new NotFoundError('User')
        return user as unknown as UserDTO
    },

    async create(data: { email: string; name?: string; admin?: boolean; basePayRate?: number }): Promise<UserDTO> {
        const defaultPassword = process.env.DEFAULT_PASSWORD
        if (!defaultPassword) throw new Error('DEFAULT_PASSWORD not configured')

        const passwordHash = await bcrypt.hash(defaultPassword, 12)
        const user = await prisma.user.create({
            data: {
                email: data.email,
                name: data.name ?? null,
                admin: data.admin ?? false,
                password: passwordHash,
                basePayRate: data.basePayRate ?? null,
            },
        })
        return toUserDTO(user as any)
    },

    async changePassword(userId: number, requesterId: number, currentPassword: string, newPassword: string): Promise<void> {
        if (requesterId !== userId) throw new ForbiddenError('Can only change your own password')

        const user = await prisma.user.findUnique({ where: { id: userId } })
        if (!user) throw new NotFoundError('User')

        const match = await bcrypt.compare(currentPassword, user.password)
        if (!match) throw new AuthError('Current password is incorrect')

        const newHash = await bcrypt.hash(newPassword, 12)
        await prisma.user.update({
            where: { id: userId },
            data: { password: newHash, mustChangePassword: false },
        })
    },

    async update(id: number, data: { email?: string; name?: string; admin?: boolean; basePayRate?: number | null }): Promise<UserDTO> {
        const existing = await prisma.user.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('User')

        const updateData: Record<string, unknown> = {}
        if (data.email !== undefined) updateData.email = data.email
        if (data.name !== undefined) updateData.name = data.name
        if (data.admin !== undefined) updateData.admin = data.admin
        if (data.basePayRate !== undefined) updateData.basePayRate = data.basePayRate

        const updated = await prisma.user.update({
            where: { id },
            data: updateData,
            select: { id: true, name: true, email: true, admin: true, basePayRate: true },
        })
        return updated as unknown as UserDTO
    },

    async getProfile(id: number): Promise<UserProfileDTO> {
        const user = await prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, admin: true, basePayRate: true, createdAt: true, mustChangePassword: true },
        })
        if (!user) throw new NotFoundError('User')
        return user as unknown as UserProfileDTO
    },
}
