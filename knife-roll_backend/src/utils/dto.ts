import type { User, Schedule, Shift, Station } from '../generated/prisma/client'

export type UserDTO = Pick<User, 'id' | 'email' | 'name' | 'admin' | 'basePayRate'>

export function toUserDTO(user: User): UserDTO {
    const { password: _p, mustChangePassword: _m, createdAt: _c, schedules: _s, shifts: _sh, ...rest } = user as any
    return rest as UserDTO
}

export type UserProfileDTO = UserDTO & { mustChangePassword: boolean; createdAt: Date }

export function toUserProfileDTO(user: any): UserProfileDTO {
    const { password: _p, schedules: _s, shifts: _sh, ...rest } = user
    return rest
}

export type ShiftDTO = Pick<Shift, 'id' | 'shiftTime' | 'date' | 'stationName' | 'status' | 'incentive' | 'userId' | 'pendingType' | 'createdAt' | 'scheduleId'>

export function toShiftDTO(shift: any): ShiftDTO {
    const { schedule: _sc, station: _st, ...rest } = shift
    return rest as ShiftDTO
}

export type StationDTO = Pick<Station, 'id' | 'name'>

export function toStationDTO(station: any): StationDTO {
    const { shifts: _sh, ...rest } = station
    return rest as StationDTO
}

export type ScheduleDTO = Pick<Schedule, 'id' | 'startDate' | 'endDate' | 'createdBy' | 'createdAt'>

export function toScheduleDTO(schedule: any): ScheduleDTO {
    const { user: _u, shifts: _sh, ...rest } = schedule
    return rest as ScheduleDTO
}
