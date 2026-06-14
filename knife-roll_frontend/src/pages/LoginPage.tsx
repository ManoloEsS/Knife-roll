import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'
import { LoginSchema } from '../lib/validation'
import { useForm } from '../lib/useForm'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [apiError, setApiError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  const { fieldError, submitting, handleSubmit } = useForm(LoginSchema, async () => {
    setApiError('')
    try {
      const res = await client.post('/auth/login', { email, password })
      const { token, user: userData } = res.data
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(userData))
      navigate(userData.admin ? '/admin' : '/cook', { replace: true })
      window.location.reload()
    } catch {
      setApiError('Invalid email or password')
    }
  })

  if (user) {
    navigate(user.admin ? '/admin' : '/cook', { replace: true })
    return null
  }

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit({ email, password })
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Knife Roll</h1>
        <p className="login-subtitle">Shift Management</p>
        <form onSubmit={onFormSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
            {fieldError('email') && <span className="field-error">{fieldError('email')}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {fieldError('password') && <span className="field-error">{fieldError('password')}</span>}
          </div>
          {apiError && <p className="error">{apiError}</p>}
          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}
