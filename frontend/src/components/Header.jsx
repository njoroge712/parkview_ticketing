import { useState } from 'react'

export default function Header({ lots, lotId, onLotChange, onFindTicket }) {
  const [code, setCode] = useState('')
  const [findError, setFindError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!code.trim()) return
    const err = await onFindTicket(code)
    setFindError(err || '')
    if (!err) setCode('')
  }

  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark">P</span>
        <span className="brand-name">ParkView</span>
      </div>

      <nav className="lot-tabs" aria-label="Parking lots">
        {lots.map((lot) => (
          <button
            key={lot.id}
            className={`lot-tab ${lot.id === lotId ? 'active' : ''}`}
            onClick={() => onLotChange(lot.id)}
          >
            <span className="lot-tab-name">{lot.name}</span>
            <span className="lot-tab-free">
              {lot.available_slots}/{lot.total_slots} free
            </span>
          </button>
        ))}
      </nav>

      <form className="find-ticket" onSubmit={submit}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Ticket code, e.g. PK-7F3A9C"
          aria-label="Find a ticket by code"
        />
        <button type="submit">Find</button>
        {findError && <span className="find-error">{findError}</span>}
      </form>
    </header>
  )
}
