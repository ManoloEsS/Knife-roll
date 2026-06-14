import { useState, useEffect } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'
import { CreateStationSchema } from '../../lib/validation'
import { useForm } from '../../lib/useForm'

interface Station {
  id: number
  name: string
}

function StationsPageInner() {
  const [stations, setStations] = useState<Station[]>([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get('/stations').then((res) => {
      setStations(res.data)
      setLoading(false)
    })
  }, [])

  const { fieldError, submitting, handleSubmit } = useForm(CreateStationSchema, async () => {
    await client.post('/stations', { name })
    setName('')
    const res = await client.get('/stations')
    setStations(res.data)
  })

  const onCreate = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit({ name })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this station?')) return
    try {
      await client.delete(`/stations/${id}`)
      const res = await client.get('/stations')
      setStations(res.data)
    } catch { /* 404 or FK */ }
  }

  return (
    <Layout>
      <h2>Stations</h2>
      <form onSubmit={onCreate} className="inline-form">
        <div className="form-group">
          <label>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="grill" />
          {fieldError('name') && <span className="field-error">{fieldError('name')}</span>}
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>Add Station</button>
      </form>
      {loading ? (
        <SkeletonTable rows={3} />
      ) : (
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Name</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {stations.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td><button onClick={() => handleDelete(s.id)} className="btn-danger btn-small">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!loading && stations.length === 0 && <p>No stations yet.</p>}
    </Layout>
  )
}

export default function StationsPage() {
  return (
    <ErrorBoundary>
      <StationsPageInner />
    </ErrorBoundary>
  )
}
