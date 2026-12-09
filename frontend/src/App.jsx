import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import Header from './components/Header.jsx'
import LotMap from './components/LotMap.jsx'
import BookingPanel from './components/BookingPanel.jsx'

const REFRESH_MS = 10_000 // re-check slot availability every 10 seconds

export default function App() {
  const [config, setConfig] = useState(null)
  const [lots, setLots] = useState([])
  const [lotId, setLotId] = useState(null)
  const [level, setLevel] = useState(1)
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [ticket, setTicket] = useState(null) // the booking in progress or found
  const [error, setError] = useState('')

  // First load: settings and lots
  useEffect(() => {
    Promise.all([api.config(), api.lots()])
      .then(([cfg, lotList]) => {
        setConfig(cfg)
        setLots(lotList)
        if (lotList.length) setLotId(lotList[0].id)
      })
      .catch(() => setError('Cannot reach the server. Is the Python backend running on port 8000?'))
  }, [])

  const refreshSlots = useCallback(() => {
    if (!lotId) return
    api.slots(lotId, level).then(setSlots).catch((e) => setError(e.message))
    api.lots().then(setLots).catch(() => {})
  }, [lotId, level])

  useEffect(() => {
    refreshSlots()
    const timer = setInterval(refreshSlots, REFRESH_MS)
    return () => clearInterval(timer)
  }, [refreshSlots])

  const lot = lots.find((l) => l.id === lotId)

  function changeLot(id) {
    setLotId(id)
    setLevel(1)
    setSelectedSlot(null)
  }

  function changeLevel(lv) {
    setLevel(lv)
    setSelectedSlot(null)
  }

  function selectSlot(slot) {
    if (ticket && ticket.status === 'pending') return // finish or cancel first
    setTicket(null)
    setSelectedSlot(slot)
  }

  function handleTicketChange(t) {
    setTicket(t)
    refreshSlots()
  }

  function resetBooking() {
    setTicket(null)
    setSelectedSlot(null)
    refreshSlots()
  }

  async function findTicket(code) {
    try {
      const t = await api.getTicket(code)
      setSelectedSlot(null)
      setTicket(t)
      return null
    } catch (e) {
      return e.message
    }
  }

  return (
    <div className="app">
      <Header lots={lots} lotId={lotId} onLotChange={changeLot} onFindTicket={findTicket} />

      {error && <div className="banner-error">{error}</div>}

      <main className="layout">
        <section className="map-area">
          {lot && (
            <LotMap
              lot={lot}
              level={level}
              onLevelChange={changeLevel}
              slots={slots}
              selectedId={selectedSlot?.id}
              onSelect={selectSlot}
            />
          )}
        </section>

        <aside className="side-panel">
          <BookingPanel
            config={config}
            lot={lot}
            slot={selectedSlot}
            ticket={ticket}
            onTicketChange={handleTicketChange}
            onDone={resetBooking}
          />
        </aside>
      </main>
    </div>
  )
}
