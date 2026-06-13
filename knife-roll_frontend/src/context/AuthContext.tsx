import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import client from '../api/client'

interface User {
  id: number
  email: string
  name: string
  admin: boolean
}

type LoginFn = (_email: string, _password: string) => Promise<void>

interface AuthContextType {
  user: User | null
  token: string | null
  login: LoginFn
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token && !user) {
      client.get('/me').then((res) => {
        setUser(res.data)
        localStorage.setItem('user', JSON.stringify(res.data))
      }).catch(() => {
        logout()
      })
    }
  }, [token, user])

  const login = async (_email: string, _password: string) => {
    setLoading(true)
    try {
      const res = await client.post('/auth/login', { email: _email, password: _password })
      const { token: newToken, user: userData } = res.data
      setToken(newToken)
      setUser(userData)
      localStorage.setItem('token', newToken)
      localStorage.setItem('user', JSON.stringify(userData))
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
