import Car, { paintFor } from './Car.jsx'
import { SLOT_TYPE_LABELS } from '../format.js'

const TYPE_ICONS = { ev: '⚡', accessible: '♿', compact: 'C' }

export default function Slot({ slot, facing, selected, onSelect }) {
  const clickable = slot.status === 'available'
  const label = `${slot.row}${String(slot.number).padStart(2, '0')}`

  return (
    <button
      className={`slot slot-${slot.status} slot-type-${slot.type} facing-${facing} ${selected ? 'selected' : ''}`}
      onClick={() => clickable && onSelect(slot)}
      disabled={!clickable}
      title={`${label} · ${SLOT_TYPE_LABELS[slot.type]} · ${slot.status}`}
      aria-pressed={selected}
    >
      <span className="slot-label">{label}</span>
      {TYPE_ICONS[slot.type] && <span className="slot-icon">{TYPE_ICONS[slot.type]}</span>}

      {slot.status === 'occupied' && <Car color={paintFor(slot.id)} />}
      {slot.status === 'held' && <span className="slot-held">HELD</span>}
      {selected && <Car color="#3ee6a8" ghost />}
    </button>
  )
}
