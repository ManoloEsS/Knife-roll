import client from '../api/client'

export interface User {
  id: number
  email: string
  name: string | null
  admin: boolean
  basePayRate: number | null
}

export interface UserProfile extends User {
  createdAt: string
  mustChangePassword: boolean
}

export const userService = {
  async list(): Promise<User[]> {
    const res = await client.get('/users')
    return res.data
  },

  async getById(id: number): Promise<User> {
    const res = await client.get(`/users/${id}`)
    return res.data
  },

  async create(data: { email: string; name?: string; admin?: boolean }): Promise<User> {
    const res = await client.post('/users', data)
    return res.data
  },

  async update(id: number, data: { name?: string; email?: string; admin?: boolean; basePayRate?: number | null }): Promise<User> {
    const res = await client.patch(`/users/${id}`, data)
    return res.data
  },

  async changePassword(id: number, currentPassword: string, newPassword: string): Promise<void> {
    await client.post(`/users/${id}/password`, { currentPassword, newPassword })
  },
}
