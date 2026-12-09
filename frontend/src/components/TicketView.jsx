import { money, dateTime, time, PAYMENT_LABELS } from '../format.js'

// Decorative barcode built from the ticket code so each ticket looks unique
function Barcode({ code }) {
  const bars = []
  let x = 0
  for (const ch of code + code) {
    const n = ch.charCodeAt(0)
    const w = (n % 3) + 1
    bars.push(<rect key={x} x={x} y="0" width={w} height="40" />)
    x += w + ((n >> 2) % 3) + 1
  }
  return (
    <svg className="barcode" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">
      {bars}
    </svg>
  )
}

export default function TicketView({ ticket, onDone }) {
  const active = ticket.status === 'paid' && new Date(ticket.ends_at) > new Date()
  const statusLabel =
    ticket.status === 'cancelled' ? 'Cancelled' : active ? 'Active' : 'Expired'

  return (
    <div className="panel">
      <p className="eyebrow">{ticket.status === 'paid' ? 'You’re parked' : 'Ticket'}</p>

      <div className={`ticket ticket-${statusLabel.toLowerCase()}`}>
        <div className="ticket-top">
          <span className="ticket-code">{ticket.id}</span>
          <span className="ticket-status">{statusLabel}</span>
        </div>

        <div className="ticket-spot">
          <div>
            <span className="muted">Spot</span>
            <strong>{ticket.slot_id.split('-').pop()}</strong>
          </div>
          <div>
            <span className="muted">Level</span>
            <strong>{ticket.level}</strong>
          </div>
          <div>
            <span className="muted">Plate</span>
            <strong>{ticket.plate}</strong>
          </div>
        </div>
        <div className="ticket-lot">{ticket.lot_name}</div>

        <div className="ticket-tear" />

        <div className="ticket-details">
          <div><span className="muted">From</span><span>{dateTime(ticket.starts_at)}</span></div>
          <div><span className="muted">Until</span><span>{time(ticket.ends_at)}</span></div>
          <div><span className="muted">Paid</span><span>{money(ticket.amount, ticket.currency)}</span></div>
          {ticket.payment_method && (
            <div><span className="muted">Via</span><span>{PAYMENT_LABELS[ticket.payment_method]}</span></div>
          )}
        </div>
        <Barcode code={ticket.id} />
      </div>

      <p className="hint">Keep the code <strong>{ticket.id}</strong> to find this ticket again.</p>
      <button className="btn-primary" onClick={() => window.print()}>Print ticket</button>
      <button className="btn-ghost" onClick={onDone}>Book another spot</button>
    </div>
  )
}
