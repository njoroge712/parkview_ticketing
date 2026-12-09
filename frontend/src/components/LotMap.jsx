import { useState } from 'react'
import Slot from './Slot.jsx'

// Rows are drawn in pairs facing each other across a driving lane:
//   [A]  ── lane ──  [B]
//   [C]  ── lane ──  [D]
function pairRows(slots) {
  const byRow = {}
  for (const s of slots) (byRow[s.row] ||= []).push(s)
  const rows = Object.keys(byRow).sort()
  const pairs = []
  for (let i = 0; i < rows.length; i += 2) {
    pairs.push([byRow[rows[i]], byRow[rows[i + 1]] || null])
  }
  return pairs
}

export default function LotMap({ lot, level, onLevelChange, slots, selectedId, onSelect }) {
  const [tilted, setTilted] = useState(true)
  const pairs = pairRows(slots)
  const free = slots.filter((s) => s.status === 'available').length

  return (
    <div className="lot-map">
      <div className="map-toolbar">
        <div className="levels" role="tablist" aria-label="Levels">
          {lot.levels.map((lv) => (
            <button
              key={lv}
              role="tab"
              aria-selected={lv === level}
              className={`level-btn ${lv === level ? 'active' : ''}`}
              onClick={() => onLevelChange(lv)}
            >
              L{lv}
            </button>
          ))}
        </div>
        <div className="map-meta">
          <strong>{free}</strong> free on level {level}
        </div>
        <button className="view-toggle" onClick={() => setTilted((t) => !t)}>
          {tilted ? 'Flat view' : '3D view'}
        </button>
      </div>

      <div className="stage">
        <div className={`ground ${tilted ? 'tilted' : ''}`}>
          <div className="entrance">
            <span>▼ ENTRANCE</span>
          </div>

          {pairs.map(([top, bottom], i) => (
            <div className="bay" key={i}>
              <div className="slot-row">
                {top.map((s) => (
                  <Slot key={s.id} slot={s} facing="down" selected={s.id === selectedId} onSelect={onSelect} />
                ))}
              </div>
              <div className="lane">
                <span className="lane-arrows">→ → →</span>
              </div>
              {bottom && (
                <div className="slot-row">
                  {bottom.map((s) => (
                    <Slot key={s.id} slot={s} facing="up" selected={s.id === selectedId} onSelect={onSelect} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <ul className="legend">
        <li><span className="swatch sw-available" /> Available</li>
        <li><span className="swatch sw-selected" /> Your pick</li>
        <li><span className="swatch sw-held" /> Being booked</li>
        <li><span className="swatch sw-occupied" /> Occupied</li>
        <li>⚡ EV charging</li>
        <li>♿ Accessible</li>
        <li>C Compact</li>
      </ul>
    </div>
  )
}
