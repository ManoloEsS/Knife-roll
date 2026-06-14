import client from '../api/client'
import type { Shift } from './scheduleService'

export const shiftService = {
  async listMine(filters?: {
    status?: string
    station?: string
    from?: string
    to?: string
  }): Promise<Shift[]> {
    const res = await client.get('/me/shifts', {
      params: { mine: 'true', ...filters },
    })
    return res.data
  },

  async listAvailable(filters?: {
    station?: string
    from?: string
    to?: string
  }): Promise<Shift[]> {
    const res = await client.get('/me/shifts', {
      params: { status: 'available', ...filters },
    })
    return res.data
  },

  async pickUp(id: number): Promise<Shift> {
    const res = await client.post(`/me/shifts/${id}/pickup`)
    return res.data
  },

  async drop(id: number): Promise<Shift> {
    const res = await client.post(`/me/shifts/${id}/drop`)
    return res.data
  },

  async update(id: number, data: { userId?: number | null; status?: string; incentive?: number | null }): Promise<Shift> {
    const res = await client.patch(`/shifts/${id}`, data)
    return res.data
  },

  async remove(id: number): Promise<void> {
    await client.delete(`/shifts/${id}`)
  },
}
