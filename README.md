# ParkView: Parking Lot Ticketing System

Drivers see a live map of the parking lot, tap the empty bay they want, pay, and get a ticket, all on one screen.

- **Frontend:** React + Vite (`frontend/`)
- **Backend:** Python + FastAPI + SQLite (`backend/`)

## Run it

You need **Python 3.10+** and **Node.js 18+**. Use two terminals.

**Terminal 1: backend (port 8000)**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The first start creates `parking.db` with two demo lots and some parked cars.
API docs you can click through: http://localhost:8000/docs

**Terminal 2: frontend (port 5173)**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

To wipe the database and start fresh: `cd backend && python -m app.seed --reset`

## How it works

1. Pick a lot (top bar) and a level (L1, L2…).
2. Tap a free bay. Toggle **3D view / Flat view** to change the angle.
3. Enter a plate and hours. The bay is **held for 10 minutes** while you pay.
4. Pay (simulated) and get a ticket with a code like `PK-7F3A9C`.
5. Use **Find** in the top bar to look a ticket up again.

The map refreshes every 10 seconds, so bays booked by other people show up.

## Project layout

```
backend/
  app/
    main.py          app setup, /api/health, /api/config
    config.py        prices, currency, hold time  ← change settings here
    db.py            SQLite tables
    schemas.py       request/response shapes
    services.py      slot availability, pricing, ticket rules
    seed.py          demo data
    routes/
      lots.py        GET /api/lots, GET /api/lots/{id}/slots
      tickets.py     create, pay, cancel, look up tickets
frontend/
  src/
    App.jsx          page state: which lot, level, slot, ticket
    api.js           every call to the backend
    styles.css       all styling (colours at the top)
    components/
      Header.jsx       lot switcher + ticket search
      LotMap.jsx       the parking map, levels, 3D toggle
      Slot.jsx         one parking bay
      Car.jsx          top-down car drawing
      BookingPanel.jsx plate/hours → payment → ticket
      TicketView.jsx   the printable ticket
```

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/api/lots` | All lots with free/total counts |
| GET | `/api/lots/{lot_id}/slots?level=1` | Bays on a level with status: `available`, `held`, `occupied` |
| POST | `/api/tickets` | `{slot_id, plate, hours}` → holds the bay, returns a pending ticket |
| POST | `/api/tickets/{id}/pay` | `{method: "mobile_money" \| "card"}` → marks it paid |
| POST | `/api/tickets/{id}/cancel` | Releases an unpaid hold |
| GET | `/api/tickets/{id}` | Look up a ticket |

## Good next steps

- Real payments: replace `process_payment()` in `backend/app/routes/tickets.py` with MTN MoMo / Airtel Money or a card gateway.
- User accounts and a "My tickets" history
- Extend a parking session, refunds
- Admin screen: edit lots and layouts, see revenue
- Real QR code on the ticket for the exit gate
- Live updates with WebSockets instead of the 10-second refresh
- A true 3D lot view (e.g. react-three-fiber)
