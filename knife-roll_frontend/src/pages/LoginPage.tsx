import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../context/AuthContext'
import { LoginSchema, type LoginInput } from '../lib/validation'

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  })

  if (user) {
    navigate(user.admin ? '/admin' : '/cook', { replace: true })
    return null
  }

  const onSubmit = async (data: LoginInput) => {
    try {
      const userData = await login(data.email, data.password)
      navigate(userData.admin ? '/admin' : '/cook', { replace: true })
    } catch {
      setError('root', { message: 'Invalid email or password' })
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Knife Roll</h1>
        <p className="login-subtitle">Shift Management</p>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" {...register('email')} autoFocus />
            {errors.email && <span className="field-error">{errors.email.message}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" {...register('password')} />
            {errors.password && <span className="field-error">{errors.password.message}</span>}
          </div>
          {errors.root && <p className="error">{errors.root.message}</p>}
          <button type="submit" className="btn-primary btn-full" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}
