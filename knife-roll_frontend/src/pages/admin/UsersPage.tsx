import { useState, useEffect } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'
import { CreateUserSchema } from '../../lib/validation'
import { useForm } from '../../lib/useForm'

interface User {
  id: number
  email: string
  name: string | null
  admin: boolean
  basePayRate: number | null
}

function UsersPageInner() {
  const [users, setUsers] = useState<User[]>([])
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [admin, setAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get('/users').then((res) => {
      setUsers(res.data)
      setLoading(false)
    })
  }, [])

  const { fieldError, submitting, handleSubmit } = useForm(CreateUserSchema, async () => {
    await client.post('/users', { email, name: name || undefined, admin })
    setEmail('')
    setName('')
    setAdmin(false)
    const res = await client.get('/users')
    setUsers(res.data)
  })

  const onCreate = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit({ email, name, admin })
  }

  return (
    <Layout>
      <h2>Users</h2>
      <form onSubmit={onCreate} className="inline-form">
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {fieldError('email') && <span className="field-error">{fieldError('email')}</span>}
        </div>
        <div className="form-group">
          <label>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-group checkbox-group">
          <label>
            <input type="checkbox" checked={admin} onChange={(e) => setAdmin(e.target.checked)} />
            Admin
          </label>
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>Create User</button>
      </form>
      {loading ? (
        <SkeletonTable rows={4} />
      ) : (
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Email</th><th>Name</th><th>Role</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.name || '-'}</td>
                <td>{u.admin ? 'Admin' : 'Cook'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Layout>
  )
}

export default function UsersPage() {
  return (
    <ErrorBoundary>
      <UsersPageInner />
    </ErrorBoundary>
  )
}
