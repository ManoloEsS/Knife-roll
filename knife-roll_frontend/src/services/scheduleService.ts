import client from '../api/client'

export interface Schedule {
  id: number
  startDate: string
  endDate: string
  createdBy: number
  createdAt: string
}

export interface Shift {
  id: number
  shiftTime: string
  date: string
  stationName: string
  status: string
  incentive: number | null
  userId: number | null
  pendingType: string | null
  scheduleId: number
}

export const scheduleService = {
  async list(): Promise<Schedule[]> {
    const res = await client.get('/schedules')
    return res.data
  },

  async getById(id: number): Promise<Schedule & { shifts: Shift[] }> {
    const res = await client.get(`/schedules/${id}`)
    return res.data
  },

  async create(data: { startDate: string; endDate: string; createdBy: number }): Promise<Schedule> {
    const res = await client.post('/schedules', data)
    return res.data
  },

  async update(id: number, data: { startDate?: string; endDate?: string }): Promise<Schedule> {
    const res = await client.patch(`/schedules/${id}`, data)
    return res.data
  },

  async remove(id: number, confirm = false): Promise<void> {
    await client.delete(`/schedules/${id}${confirm ? '?confirm=true' : ''}`)
  },
}
