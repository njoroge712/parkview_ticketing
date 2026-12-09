import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { money, SLOT_TYPE_LABELS, PAYMENT_LABELS } from '../format.js'
import TicketView from './TicketView.jsx'

// Which step to show is decided by what we have:
//   nothing picked → intro
//   slot picked    → details (plate + hours)
//   pending ticket → payment
//   paid/cancelled → ticket
export default function BookingPanel({ config, lot, slot, ticket, onTicketChange, onDone }) {
  if (ticket && ticket.status === 'pending') {
    return <PaymentStep ticket={ticket} onTicketChange={onTicketChange} onDone={onDone} />
  }
  if (ticket) {
    return <TicketView ticket={ticket} onDone={onDone} />
  }
  if (slot && config) {
    return <DetailsStep config={config} lot={lot} slot={slot} onTicketChange={onTicketChange} />
  }
  return <Intro />
}

function Intro() {
  return (
    <div className="panel intro">
      <p className="eyebrow">How it works</p>
      <h2>Pick the spot you can see.</h2>
      <ol className="steps">
        <li><span>1</span> Choose a lot and level at the top.</li>
        <li><span>2</span> Tap any empty bay on the map.</li>
        <li><span>3</span> Enter your plate and how long you'll stay.</li>
        <li><span>4</span> Pay, and your ticket appears here.</li>
      </ol>
    </div>
  )
}

function DetailsStep({ config, lot, slot, onTicketChange }) {
  const [plate, setPlate] = useState('')
  const [hours, setHours] = useState(2)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const total = slot.hourly_rate * hours

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onTicketChange(await api.createTicket(slot.id, plate, hours))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <p className="eyebrow">Your spot</p>
      <div className="spot-hero">
        <span className="spot-code">{slot.row}{String(slot.number).padStart(2, '0')}</span>
        <div>
          <div className="spot-lot">{lot.name}</div>
          <div className="muted">Level {slot.level} · {SLOT_TYPE_LABELS[slot.type]}</div>
        </div>
      </div>

      <label className="field">
        <span>Number plate</span>
        <input
          value={plate}
          onChange={(e) => setPlate(e.target.value.toUpperCase())}
          placeholder="RAB 123C"
          required
          minLength={2}
          maxLength={12}
          autoFocus
        />
      </label>

      <label className="field">
        <span>How long? <strong>{hours} {hours === 1 ? 'hour' : 'hours'}</strong></span>
        <input
          type="range"
          min={1}
          max={config.max_hours}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
        />
      </label>

      <div className="price-row">
        <span className="muted">{money(slot.hourly_rate, config.currency)} / hour</span>
        <span className="price">{money(total, config.currency)}</span>
      </div>

      {error && <p className="form-error">{error}</p>}

      <button className="btn-primary" disabled={busy || plate.trim().length < 2}>
        {busy ? 'Holding your spot…' : 'Hold this spot & pay'}
      </button>
      <p className="hint">We'll hold it for {config.hold_minutes} minutes while you pay.</p>
    </form>
  )
}

function useCountdown(untilIso) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return Math.max(0, Math.floor((new Date(untilIso) - now) / 1000))
}

function PaymentStep({ ticket, onTicketChange, onDone }) {
  const [method, setMethod] = useState('mobile_money')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const secondsLeft = useCountdown(ticket.hold_expires_at)
  const mm = Math.floor(secondsLeft / 60)
  const ss = String(secondsLeft % 60).padStart(2, '0')

  async function pay() {
    setBusy(true)
    setError('')
    try {
      onTicketChange(await api.payTicket(ticket.id, method))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function cancel() {
    await api.cancelTicket(ticket.id).catch(() => {})
    onDone()
  }

  return (
    <div className="panel">
      <p className="eyebrow">Payment</p>
      <div className="hold-timer">
        <span>Spot {ticket.slot_id.split('-').pop()} held for</span>
        <strong className={secondsLeft < 60 ? 'urgent' : ''}>{mm}:{ss}</strong>
      </div>

      <div className="summary">
        <div><span className="muted">Plate</span><span>{ticket.plate}</span></div>
        <div><span className="muted">Duration</span><span>{ticket.hours} h</span></div>
        <div className="summary-total">
          <span>Total</span><span>{money(ticket.amount, ticket.currency)}</span>
        </div>
      </div>

      <div className="methods" role="radiogroup" aria-label="Payment method">
        {Object.entries(PAYMENT_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={method === key}
            className={`method ${method === key ? 'active' : ''}`}
            onClick={() => setMethod(key)}
          >
            {key === 'mobile_money' ? '📱' : '💳'} {label}
          </button>
        ))}
      </div>

      {error && <p className="form-error">{error}</p>}

      <button className="btn-primary" onClick={pay} disabled={busy || secondsLeft === 0}>
        {busy ? 'Processing…' : `Pay ${money(ticket.amount, ticket.currency)}`}
      </button>
      <button className="btn-ghost" onClick={cancel}>Cancel booking</button>
      <p className="hint">Demo payment: no money is charged.</p>
    </div>
  )
}
