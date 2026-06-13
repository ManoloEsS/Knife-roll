import { useState, useEffect, useCallback } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    await client.post('/schedules', {
      startDate, endDate, createdBy: user.id,
    })
    setStartDate('')
    setEndDate('')
    fetchSchedules()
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
      <form onSubmit={handleCreate} className="inline-form">
        <div className="form-group">
          <label>Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
        </div>
        <button type="submit" className="btn-primary">Create Schedule</button>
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
