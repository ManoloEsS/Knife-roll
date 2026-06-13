import { useState, useEffect, useCallback } from 'react'
import client from '../../api/client'
import Layout from '../../components/Layout'
import ShiftCard from '../../components/ShiftCard'
import { SkeletonCard } from '../../components/Skeleton'
import { useSocket } from '../../hooks/useSocket'

interface Shift {
  id: number
  shiftTime: string
  date: string
  stationName: string
  status: string
  incentive: number | null
  userId: number | null
  pendingType: string | null
}

export default function CookDashboard() {
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'mine' | 'available'>('mine')

  const fetchShifts = useCallback(async () => {
    setLoading(true)
    try {
      const params = tab === 'mine' ? { mine: 'true' } : { status: 'available' }
      const res = await client.get('/me/shifts', { params })
      setShifts(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [tab])

  useEffect(() => { fetchShifts() }, [fetchShifts])

  useSocket((event, data) => {
    const d = data as Record<string, unknown>
    if (event === 'shift:pickup' || event === 'shift:drop' || event === 'shift:updated') {
      setShifts((prev) =>
        prev.map((s) => (s.id === d.id ? { ...s, ...d } as Shift : s))
      )
    }
  })

  return (
    <Layout>
      <div className="tab-bar">
        <button
          className={`tab ${tab === 'mine' ? 'active' : ''}`}
          onClick={() => setTab('mine')}
        >
          My Shifts
        </button>
        <button
          className={`tab ${tab === 'available' ? 'active' : ''}`}
          onClick={() => setTab('available')}
        >
          Available Shifts
        </button>
      </div>
      {loading ? (
        <div className="shift-list">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="shift-list">
          {shifts.map((shift) => (
            <ShiftCard
              key={shift.id}
              shift={shift}
              onUpdate={fetchShifts}
              showPick={tab === 'available'}
              showDrop={tab === 'mine'}
            />
          ))}
          {shifts.length === 0 && <p>No shifts found.</p>}
        </div>
      )}
    </Layout>
  )
}
