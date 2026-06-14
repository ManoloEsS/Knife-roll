import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'
import { CreateUserSchema, type CreateUserInput } from '../../lib/validation'
import { userService, type User } from '../../services/userService'

function UsersPageInner() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateUserInput>({
    resolver: zodResolver(CreateUserSchema),
  })

  useEffect(() => {
    userService.list().then((data) => {
      setUsers(data)
      setLoading(false)
    })
  }, [])

  const onCreate = async (data: CreateUserInput) => {
    await userService.create({ ...data, admin: data.admin ?? false })
    reset()
    const updated = await userService.list()
    setUsers(updated)
  }

  return (
    <Layout>
      <h2>Users</h2>
      <form onSubmit={handleSubmit(onCreate)} className="inline-form">
        <div className="form-group">
          <label>Email</label>
          <input type="email" {...register('email')} />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>
        <div className="form-group">
          <label>Name</label>
          <input type="text" {...register('name')} />
        </div>
        <div className="form-group checkbox-group">
          <label>
            <input type="checkbox" {...register('admin')} />
            Admin
          </label>
        </div>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>Create User</button>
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
