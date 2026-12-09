// Top-down car drawing. `color` sets the body paint.
export default function Car({ color = '#5b6b8c', ghost = false }) {
  return (
    <svg
      className={`car ${ghost ? 'car-ghost' : ''}`}
      viewBox="0 0 40 72"
      aria-hidden="true"
    >
      <rect x="3" y="2" width="34" height="68" rx="10" fill={color} />
      {/* windscreen and rear window */}
      <path d="M8 20 Q20 13 32 20 L30 29 Q20 26 10 29 Z" fill="rgba(10,16,28,.75)" />
      <path d="M10 52 Q20 55 30 52 L31 59 Q20 63 9 59 Z" fill="rgba(10,16,28,.7)" />
      {/* roof highlight */}
      <rect x="11" y="31" width="18" height="19" rx="3" fill="rgba(255,255,255,.12)" />
      {/* headlights */}
      <rect x="7" y="3" width="7" height="3" rx="1.5" fill="#fff6c8" />
      <rect x="26" y="3" width="7" height="3" rx="1.5" fill="#fff6c8" />
      {/* mirrors */}
      <rect x="0" y="22" width="4" height="5" rx="1.5" fill={color} />
      <rect x="36" y="22" width="4" height="5" rx="1.5" fill={color} />
    </svg>
  )
}

const PAINTS = ['#c0392b', '#2c6fbb', '#e8e8e8', '#1f2a36', '#8e9aa6', '#2e8b57', '#d4a017', '#6c3483']

// Same slot always gets the same car colour
export function paintFor(id) {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return PAINTS[h % PAINTS.length]
}
