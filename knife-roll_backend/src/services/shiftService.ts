import { prisma } from '../utils/db'
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors'
import type { ShiftDTO } from '../utils/dto'
import { toShiftDTO } from '../utils/dto'
import { emitShiftUpdate } from '../utils/ws'

export const shiftService = {
    async update(id: number, data: { userId?: number | null; status?: 'available' | 'assigned' | 'pending'; incentive?: number | null }): Promise<ShiftDTO> {
        const existing = await prisma.shift.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('Shift')

        const updateData: Record<string, unknown> = {}
        if (data.userId !== undefined) updateData.userId = data.userId
        if (data.status !== undefined) updateData.status = data.status
        if (data.incentive !== undefined) updateData.incentive = data.incentive

        const updated = await prisma.shift.update({ where: { id }, data: updateData })
        emitShiftUpdate('shift:updated', { id, ...data })
        return toShiftDTO(updated)
    },

    async remove(id: number): Promise<void> {
        const existing = await prisma.shift.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('Shift')
        await prisma.shift.delete({ where: { id } })
    },

    async listForUser(userId: number, filters: {
        mine?: string
        status?: string
        station?: string
        from?: string
        to?: string
    }): Promise<any[]> {
        const mineFilter = filters.mine === 'true' || filters.mine === undefined
        const orClause: Array<{ userId: number } | { status: 'available' }> = mineFilter
            ? [{ userId }, { status: 'available' }]
            : [{ status: 'available' }]

        const dateFilter: { gte?: Date; lte?: Date } = {}
        if (filters.from) dateFilter.gte = new Date(filters.from)
        if (filters.to) dateFilter.lte = new Date(filters.to)

        return prisma.shift.findMany({
            where: {
                OR: orClause,
                ...(filters.status ? { status: filters.status as 'available' | 'assigned' | 'pending' } : {}),
                ...(filters.station ? { stationName: filters.station } : {}),
                ...(filters.from || filters.to ? { date: dateFilter } : {}),
            },
            include: { schedule: true, station: true },
            orderBy: { date: 'asc' },
        })
    },

    async pickUp(shiftId: number, userId: number): Promise<any> {
        const shift = await prisma.shift.findUnique({ where: { id: shiftId } })
        if (!shift) throw new NotFoundError('Shift')
        if (shift.status !== 'available') throw new ValidationError('Shift is not available')

        const SHIFT_HOURS = 4
        const assignedShifts = await prisma.shift.findMany({
            where: { userId, status: 'assigned' },
            select: { id: true },
        })

        const totalHours = assignedShifts.length * SHIFT_HOURS
        const isOvertime = totalHours + SHIFT_HOURS > 40

        const updated = await prisma.shift.update({
            where: { id: shiftId },
            data: {
                userId,
                status: isOvertime ? 'pending' : 'assigned',
                pendingType: isOvertime ? 'pickup' : null,
            },
        })
        emitShiftUpdate('shift:pickup', { id: shiftId, userId, status: updated.status })
        return updated
    },

    async drop(shiftId: number, userId: number): Promise<any> {
        const shift = await prisma.shift.findUnique({ where: { id: shiftId } })
        if (!shift) throw new NotFoundError('Shift')
        if (shift.status !== 'assigned') throw new ValidationError('Shift must be assigned to drop')
        if (shift.userId !== userId) throw new ForbiddenError('Shift does not belong to you')

        const updated = await prisma.shift.update({
            where: { id: shiftId },
            data: { status: 'pending', pendingType: 'drop' },
        })
        emitShiftUpdate('shift:drop', { id: shiftId, userId, status: 'pending' })
        return updated
    },
}
