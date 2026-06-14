import client from '../api/client'

export interface LoginResponse {
  token: string
  refreshToken: string
  mustChangePassword: boolean
  user: {
    id: number
    email: string
    name: string
    admin: boolean
  }
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await client.post('/auth/login', { email, password })
    return res.data
  },

  async refresh(): Promise<{ token: string; refreshToken: string }> {
    const res = await client.post('/auth/refresh')
    return res.data
  },
}
