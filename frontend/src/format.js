export function money(amount, currency = 'RWF') {
  return `${amount.toLocaleString()} ${currency}`
}

export function time(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function dateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString([], {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export const SLOT_TYPE_LABELS = {
  standard: 'Standard',
  compact: 'Compact',
  ev: 'EV charging',
  accessible: 'Accessible',
}

export const PAYMENT_LABELS = {
  mobile_money: 'Mobile Money',
  card: 'Card',
}
