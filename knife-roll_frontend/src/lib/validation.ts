import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const CreateUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().optional(),
  admin: z.boolean().default(false),
})

export const CreateStationSchema = z.object({
  name: z.string().min(1, 'Station name is required'),
})

export const CreateScheduleSchema = z.object({
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
}).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
  message: 'End date must be on or after start date',
  path: ['endDate'],
})

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
})

export type LoginInput = z.infer<typeof LoginSchema>
export type CreateUserInput = z.infer<typeof CreateUserSchema>
export type CreateStationInput = z.infer<typeof CreateStationSchema>
export type CreateScheduleInput = z.infer<typeof CreateScheduleSchema>
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>
