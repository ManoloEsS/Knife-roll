import { shiftService } from '../services/shiftService'
import type { Shift } from '../services/scheduleService'

interface Props {
  shift: Shift
  onUpdate: () => void
  showPick?: boolean
  showDrop?: boolean
}

export default function ShiftCard({ shift, onUpdate, showPick, showDrop }: Props) {
  const handlePickup = async () => {
    try {
      await shiftService.pickUp(shift.id)
      onUpdate()
    } catch {
      alert('Failed to pick up shift')
    }
  }

  const handleDrop = async () => {
    if (!confirm('Drop this shift?')) return
    try {
      await shiftService.drop(shift.id)
      onUpdate()
    } catch {
      alert('Failed to drop shift')
    }
  }

  const dateStr = new Date(shift.date).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  })

  return (
    <div className={`shift-card shift-${shift.status}`}>
      <div className="shift-header">
        <span className="shift-date">{dateStr}</span>
        <span className="shift-time">{shift.shiftTime}</span>
        <span className="shift-station">{shift.stationName}</span>
      </div>
      <div className="shift-body">
        <span className={`shift-status status-${shift.status}`}>{shift.status}</span>
        {shift.incentive && <span className="shift-incentive">+${shift.incentive.toFixed(2)}</span>}
        {shift.pendingType && <span className="shift-pending">{shift.pendingType}</span>}
      </div>
      <div className="shift-actions">
        {showPick && shift.status === 'available' && (
          <button onClick={handlePickup} className="btn-primary btn-small">Pick Up</button>
        )}
        {showDrop && shift.status === 'assigned' && (
          <button onClick={handleDrop} className="btn-danger btn-small">Drop</button>
        )}
      </div>
    </div>
  )
}
