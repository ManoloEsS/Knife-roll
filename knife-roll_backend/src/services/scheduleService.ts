import { prisma } from '../utils/db'
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors'
import type { ScheduleDTO } from '../utils/dto'
import { emitShiftUpdate } from '../utils/ws'

export const scheduleService = {
    async list(): Promise<ScheduleDTO[]> {
        return prisma.schedule.findMany() as unknown as ScheduleDTO[]
    },

    async searchByDate(startDate: string): Promise<ScheduleDTO[]> {
        const startOfDay = new Date(startDate)
        const endOfDay = new Date(startOfDay)
        endOfDay.setDate(endOfDay.getDate() + 1)

        return prisma.schedule.findMany({
            where: { startDate: { gte: startOfDay, lt: endOfDay } },
        }) as unknown as ScheduleDTO[]
    },

    async create(data: { startDate: string; endDate: string; createdBy: number }): Promise<ScheduleDTO> {
        const schedule = await prisma.schedule.create({
            data: {
                startDate: new Date(data.startDate),
                endDate: new Date(data.endDate),
                createdBy: data.createdBy,
            },
        })
        return schedule as unknown as ScheduleDTO
    },

    async getById(id: number): Promise<any> {
        const schedule = await prisma.schedule.findUnique({
            where: { id },
            include: { shifts: true },
        })
        if (!schedule) throw new NotFoundError('Schedule')
        return schedule
    },

    async update(id: number, data: { startDate?: string; endDate?: string }): Promise<ScheduleDTO> {
        const existing = await prisma.schedule.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('Schedule')

        if (data.startDate && !data.endDate && new Date(data.startDate) > existing.endDate) {
            throw new ValidationError('startDate must not exceed existing endDate')
        }
        if (data.endDate && !data.startDate && new Date(data.endDate) < existing.startDate) {
            throw new ValidationError('endDate must not be before existing startDate')
        }

        const updateData: Record<string, Date> = {}
        if (data.startDate) updateData.startDate = new Date(data.startDate)
        if (data.endDate) updateData.endDate = new Date(data.endDate)

        const updated = await prisma.schedule.update({ where: { id }, data: updateData })
        return updated as unknown as ScheduleDTO
    },

    async remove(id: number, confirm: boolean): Promise<void> {
        const existing = await prisma.schedule.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('Schedule')

        const shiftCount = await prisma.shift.count({ where: { scheduleId: id } })
        if (shiftCount > 0 && !confirm) {
            throw new ConflictError(`Schedule has ${shiftCount} shifts. Use confirm=true to delete.`)
        }

        await prisma.schedule.delete({ where: { id } })
    },

    async createShift(scheduleStartDate: string, data: {
        shiftTime: 'breakfast' | 'lunch' | 'dinner'
        date: string
        stationName: string
        incentive?: number | null
        userId?: number
        status?: 'available' | 'assigned' | 'pending'
    }): Promise<any> {
        const startOfDay = new Date(scheduleStartDate)
        const schedule = await prisma.schedule.findUnique({ where: { startDate: startOfDay } })
        if (!schedule) throw new NotFoundError('Schedule')

        const shiftDate = new Date(data.date)
        if (shiftDate < schedule.startDate || shiftDate > schedule.endDate) {
            throw new ValidationError('shift date must be within schedule date')
        }

        const shift = await prisma.shift.create({
            data: {
                shiftTime: data.shiftTime,
                date: shiftDate,
                stationName: data.stationName,
                incentive: data.incentive ?? null,
                userId: data.userId ?? null,
                status: data.status ?? 'available',
                scheduleId: schedule.id,
            },
        })
        emitShiftUpdate('shift:created', { id: shift.id, scheduleId: schedule.id })
        return shift
    },
}
