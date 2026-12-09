// All calls to the Python backend live here.
// Vite forwards /api/* to http://localhost:8000 during development.

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = typeof data.detail === 'string' ? data.detail : 'Something went wrong'
    throw new Error(message)
  }
  return data
}

export const api = {
  config: () => request('/config'),
  lots: () => request('/lots'),
  slots: (lotId, level) => request(`/lots/${lotId}/slots?level=${level}`),
  createTicket: (slotId, plate, hours) =>
    request('/tickets', {
      method: 'POST',
      body: JSON.stringify({ slot_id: slotId, plate, hours }),
    }),
  payTicket: (ticketId, method) =>
    request(`/tickets/${ticketId}/pay`, {
      method: 'POST',
      body: JSON.stringify({ method }),
    }),
  cancelTicket: (ticketId) => request(`/tickets/${ticketId}/cancel`, { method: 'POST' }),
  getTicket: (ticketId) => request(`/tickets/${encodeURIComponent(ticketId.trim())}`),
}
