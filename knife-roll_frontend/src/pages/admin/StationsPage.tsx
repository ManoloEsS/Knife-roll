import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Layout from '../../components/Layout'
import { SkeletonTable } from '../../components/Skeleton'
import ErrorBoundary from '../../components/ErrorBoundary'
import { CreateStationSchema, type CreateStationInput } from '../../lib/validation'
import { stationService, type Station } from '../../services/stationService'

function StationsPageInner() {
  const [stations, setStations] = useState<Station[]>([])
  const [loading, setLoading] = useState(true)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateStationInput>({
    resolver: zodResolver(CreateStationSchema),
  })

  useEffect(() => {
    stationService.list().then((data) => {
      setStations(data)
      setLoading(false)
    })
  }, [])

  const onCreate = async (data: CreateStationInput) => {
    await stationService.create(data.name)
    reset()
    const updated = await stationService.list()
    setStations(updated)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this station?')) return
    await stationService.remove(id)
    const data = await stationService.list()
    setStations(data)
  }

  return (
    <Layout>
      <h2>Stations</h2>
      <form onSubmit={handleSubmit(onCreate)} className="inline-form">
        <div className="form-group">
          <label>Name</label>
          <input type="text" {...register('name')} placeholder="grill" />
          {errors.name && <span className="field-error">{errors.name.message}</span>}
        </div>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>Add Station</button>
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
