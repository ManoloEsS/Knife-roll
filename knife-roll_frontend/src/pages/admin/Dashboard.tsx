import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'
import { CreateScheduleSchema, type CreateScheduleInput } from '../../lib/validation'
import { scheduleService, type Schedule } from '../../services/scheduleService'

function AdminDashboardInner() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateScheduleInput>({
    resolver: zodResolver(CreateScheduleSchema),
  })

  useEffect(() => {
    scheduleService.list().then((data) => {
      setSchedules(data)
      setLoading(false)
    })
  }, [])

  const onCreate = async (data: CreateScheduleInput) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    await scheduleService.create({ ...data, createdBy: user.id })
    reset()
    const updated = await scheduleService.list()
    setSchedules(updated)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this schedule?')) return
    await scheduleService.remove(id, true)
    const data = await scheduleService.list()
    setSchedules(data)
  }

  return (
    <Layout>
      <h2>Schedules</h2>
      <form onSubmit={handleSubmit(onCreate)} className="inline-form">
        <div className="form-group">
          <label>Start Date</label>
          <input type="date" {...register('startDate')} />
          {errors.startDate && <span className="field-error">{errors.startDate.message}</span>}
        </div>
        <div className="form-group">
          <label>End Date</label>
          <input type="date" {...register('endDate')} />
          {errors.endDate && <span className="field-error">{errors.endDate.message}</span>}
        </div>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>Create Schedule</button>
      </form>
      {loading ? (
        <SkeletonTable rows={4} />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Start</th>
              <th>End</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.id}>
                <td>{new Date(s.startDate).toLocaleDateString()}</td>
                <td>{new Date(s.endDate).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => handleDelete(s.id)} className="btn-danger btn-small">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!loading && schedules.length === 0 && <p>No schedules yet.</p>}
    </Layout>
  )
}

export default function AdminDashboard() {
  return (
    <ErrorBoundary>
      <AdminDashboardInner />
    </ErrorBoundary>
  )
}
