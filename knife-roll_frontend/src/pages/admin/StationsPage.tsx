import { useState, useEffect } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await client.post('/stations', { name })
    setName('')
    const res = await client.get('/stations')
    setStations(res.data)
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
      <form onSubmit={handleCreate} className="inline-form">
        <div className="form-group">
          <label>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="grill" required />
        </div>
        <button type="submit" className="btn-primary">Add Station</button>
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
