import { z } from 'zod'

// TODO: Refine and complete all schemas - these are minimal implementations for US-1

export const CreateScheduleSchema = z.object({
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    createdBy: z.number().int(),
}).refine(data => data.endDate >= data.startDate, {
    message: 'endDate must be greater than or equal to startDate',
    path: ['endDate'],
})


export const CreateUserSchema = z.object({
    email: z.email(),
    name: z.string().optional(),
    admin: z.boolean().default(false),
    basePayRate: z.number().positive().multipleOf(0.01).optional(),
}).strict()


export const CreateShiftSchema = z.object({
    shiftTime: z.enum(['breakfast', 'lunch', 'dinner']).default('breakfast'),
    date: z.iso.date(),
    stationName: z.string().min(1),
    incentive: z.number().nonnegative().multipleOf(0.01).nullable().optional(),
    userId: z.number().int().optional(),
    status: z.enum(['available', 'assigned', 'pending']).default('available'),
})

export const CreateStationSchema = z.object({
    name: z.string().min(1),
}).strict()

export const LoginSchema = z.object({
    email: z.email(),
    password: z.string(),
})

export const ChangePasswordSchema = z.object({
    currentPassword: z.string(),
    newPassword: z.string().min(8),
})

export const UpdateScheduleSchema = z.object({
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
}).refine(data => {
    if (data.startDate && data.endDate) {
        return data.endDate >= data.startDate
    }
    return true
}, {
    message: 'endDate must be greater than or equal to startDate',
    path: ['endDate'],
}).refine(data => data.startDate !== undefined || data.endDate !== undefined, {
    message: 'At least one field must be provided',
    path: [],
})

export const UpdateStationSchema = z.object({
    name: z.string().min(1),
}).strict()

export const UpdateUserSchema = z.object({
    email: z.email().optional(),
    name: z.string().optional(),
    admin: z.boolean().optional(),
    basePayRate: z.number().positive().multipleOf(0.01).nullable().optional(),
}).strict().refine(data => {
    return Object.values(data).some(v => v !== undefined)
}, {
    message: 'At least one field must be provided',
    path: [],
})

export const UpdateShiftSchema = z.object({
    userId: z.number().int().nullable().optional(),
    status: z.enum(['available', 'assigned', 'pending']).optional(),
    incentive: z.number().positive().multipleOf(0.01).nullable().optional(),
}).refine(data => {
    return Object.values(data).some(v => v !== undefined)
}, {
    message: 'At least one field must be provided',
    path: [],
})
