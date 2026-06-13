import { useState, useEffect } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'

interface User {
  id: number
  email: string
  name: string
  admin: boolean
  basePayRate: number | null
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [admin, setAdmin] = useState(false)

  useEffect(() => {
    client.get('/users').then((res) => setUsers(res.data))
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    await client.post('/users', { email, name: name || undefined, admin })
    setEmail('')
    setName('')
    setAdmin(false)
    const res = await client.get('/users')
    setUsers(res.data)
  }

  return (
    <Layout>
      <h2>Users</h2>
      <form onSubmit={handleCreate} className="inline-form">
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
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
        <button type="submit" className="btn-primary">Create User</button>
      </form>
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
    </Layout>
  )
}
