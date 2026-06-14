/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'
import ShiftCard from '../../components/ShiftCard'
import { SkeletonCard } from '../../components/Skeleton'
import { useSocket } from '../../hooks/useSocket'
import { shiftService } from '../../services/shiftService'
import type { Shift } from '../../services/scheduleService'

export default function CookDashboard() {
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'mine' | 'available'>('mine')

  useEffect(() => {
    setLoading(true)
    const promise = tab === 'mine' ? shiftService.listMine() : shiftService.listAvailable()
    promise.then((data) => {
      setShifts(data)
      setLoading(false)
    })
  }, [tab])

  useSocket((event, data) => {
    const d = data as Record<string, unknown>
    if (event === 'shift:pickup' || event === 'shift:drop' || event === 'shift:updated') {
      setShifts((prev) =>
        prev.map((s) => (s.id === d.id ? { ...s, ...d } as Shift : s))
      )
    }
  })

  const refresh = () => {
    const promise = tab === 'mine' ? shiftService.listMine() : shiftService.listAvailable()
    promise.then((data) => setShifts(data))
  }

  return (
    <Layout>
      <div className="tab-bar">
        <button className={`tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>My Shifts</button>
        <button className={`tab ${tab === 'available' ? 'active' : ''}`} onClick={() => setTab('available')}>Available Shifts</button>
      </div>
      {loading ? (
        <div className="shift-list">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="shift-list">
          {shifts.map((shift) => (
            <ShiftCard key={shift.id} shift={shift} onUpdate={refresh} showPick={tab === 'available'} showDrop={tab === 'mine'} />
          ))}
          {shifts.length === 0 && <p>No shifts found.</p>}
        </div>
      )}
    </Layout>
  )
}
