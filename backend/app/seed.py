"""Fills an empty database with demo lots, slots and some parked cars.

Run on its own to reset everything:  python -m app.seed --reset
"""
import random
import sys
from datetime import timedelta

from .config import DB_PATH, HOURLY_RATES
from .db import get_conn, init_db
from .services import iso, new_ticket_id, now_utc

LOTS = [
    # id, name, address, levels, rows per level, slots per row
    ("downtown", "Downtown Plaza", "KN 4 Ave, Kigali", 3, ["A", "B", "C", "D"], 10),
    ("airport", "Airport Parking", "KK 15 Rd, Kigali", 2, ["A", "B", "C"], 12),
]

DEMO_PLATES = ["RAA 123A", "RAB 456B", "RAC 789C", "RAD 321D", "RAE 654E", "RAF 987F"]


def slot_type_for(row_index: int, number: int, slots_per_row: int) -> str:
    if row_index == 0 and number <= 2:
        return "accessible"   # closest to the entrance
    if row_index == 0 and number >= slots_per_row - 1:
        return "ev"
    if number == slots_per_row:
        return "compact"
    return "standard"


def seed(occupancy: float = 0.35):
    init_db()
    rng = random.Random(42)
    now = now_utc()
    with get_conn() as conn:
        if conn.execute("SELECT COUNT(*) FROM lots").fetchone()[0]:
            return  # already seeded
        for lot_id, name, address, levels, rows, per_row in LOTS:
            conn.execute("INSERT INTO lots VALUES (?, ?, ?)", (lot_id, name, address))
            for level in range(1, levels + 1):
                for r_i, row in enumerate(rows):
                    for n in range(1, per_row + 1):
                        slot_id = f"{lot_id[:3].upper()}-L{level}-{row}{n:02d}"
                        stype = slot_type_for(r_i, n, per_row)
                        conn.execute(
                            "INSERT INTO slots VALUES (?, ?, ?, ?, ?, ?)",
                            (slot_id, lot_id, level, row, n, stype),
                        )
                        # Park some demo cars so the lot looks lived-in
                        if rng.random() < occupancy:
                            hours = rng.randint(1, 6)
                            start = now - timedelta(minutes=rng.randint(0, 50))
                            conn.execute(
                                """INSERT INTO tickets
                                   (id, slot_id, plate, hours, amount, status,
                                    created_at, starts_at, ends_at, payment_method)
                                   VALUES (?, ?, ?, ?, ?, 'paid', ?, ?, ?, 'card')""",
                                (
                                    new_ticket_id(), slot_id, rng.choice(DEMO_PLATES),
                                    hours, HOURLY_RATES[stype] * hours,
                                    iso(start), iso(start), iso(start + timedelta(hours=hours)),
                                ),
                            )


if __name__ == "__main__":
    if "--reset" in sys.argv and DB_PATH.exists():
        DB_PATH.unlink()
    seed()
    print(f"Database ready at {DB_PATH}")
