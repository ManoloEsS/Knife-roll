import { prisma } from '../utils/db'
import { NotFoundError } from '../utils/errors'
import type { StationDTO } from '../utils/dto'

export const stationService = {
    async list(): Promise<any[]> {
        return prisma.station.findMany({ include: { shifts: true } })
    },

    async create(name: string): Promise<StationDTO> {
        const station = await prisma.station.create({ data: { name } })
        return station as StationDTO
    },

    async update(id: number, name: string): Promise<StationDTO> {
        const existing = await prisma.station.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('Station')
        const updated = await prisma.station.update({ where: { id }, data: { name } })
        return updated as StationDTO
    },

    async remove(id: number): Promise<void> {
        const existing = await prisma.station.findUnique({ where: { id } })
        if (!existing) throw new NotFoundError('Station')
        await prisma.station.delete({ where: { id } })
    },
}
