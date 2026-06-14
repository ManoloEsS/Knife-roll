import { useState, useEffect, useCallback } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'
import { CreateScheduleSchema } from '../../lib/validation'
import { useForm } from '../../lib/useForm'

interface Schedule {
  id: number
  startDate: string
  endDate: string
  createdBy: number
}

function AdminDashboardInner() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchSchedules = useCallback(async () => {
    setLoading(true)
    try {
      const res = await client.get('/schedules')
      setSchedules(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSchedules() }, [fetchSchedules])

  const { fieldError, submitting, handleSubmit } = useForm(CreateScheduleSchema, async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    await client.post('/schedules', { startDate, endDate, createdBy: user.id })
    setStartDate('')
    setEndDate('')
    fetchSchedules()
  })

  const onCreate = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit({ startDate, endDate })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this schedule?')) return
    try {
      await client.delete(`/schedules/${id}?confirm=true`)
      fetchSchedules()
    } catch { /* 409 */ }
  }

  return (
    <Layout>
      <h2>Schedules</h2>
      <form onSubmit={onCreate} className="inline-form">
        <div className="form-group">
          <label>Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          {fieldError('startDate') && <span className="field-error">{fieldError('startDate')}</span>}
        </div>
        <div className="form-group">
          <label>End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          {fieldError('endDate') && <span className="field-error">{fieldError('endDate')}</span>}
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>Create Schedule</button>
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
