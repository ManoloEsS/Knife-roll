import client from '../api/client'

export interface Station {
  id: number
  name: string
  shifts?: unknown[]
}

export const stationService = {
  async list(): Promise<Station[]> {
    const res = await client.get('/stations')
    return res.data
  },

  async create(name: string): Promise<Station> {
    const res = await client.post('/stations', { name })
    return res.data
  },

  async update(id: number, name: string): Promise<Station> {
    const res = await client.patch(`/stations/${id}`, { name })
    return res.data
  },

  async remove(id: number): Promise<void> {
    await client.delete(`/stations/${id}`)
  },
}
