"""Business rules: which slots are free, pricing, ticket lifecycle."""
import secrets
from datetime import datetime, timedelta, timezone

from .config import CURRENCY, HOLD_MINUTES, HOURLY_RATES


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.isoformat(timespec="seconds")


def parse(ts: str) -> datetime:
    return datetime.fromisoformat(ts)


def price_for(slot_type: str, hours: int) -> int:
    return HOURLY_RATES[slot_type] * hours


def new_ticket_id() -> str:
    # Short, readable code like "PK-7F3A9C"
    return "PK-" + secrets.token_hex(3).upper()


def blocking_tickets(conn, slot_ids=None):
    """Tickets that currently block a slot: paid and not yet ended,
    or pending and still inside the hold window. Returns {slot_id: status}."""
    now = now_utc()
    hold_cutoff = iso(now - timedelta(minutes=HOLD_MINUTES))
    rows = conn.execute(
        """
        SELECT slot_id, status FROM tickets
        WHERE (status = 'paid' AND ends_at > ?)
           OR (status = 'pending' AND created_at > ?)
        """,
        (iso(now), hold_cutoff),
    ).fetchall()
    result = {}
    for r in rows:
        if slot_ids is not None and r["slot_id"] not in slot_ids:
            continue
        # "occupied" wins over "held" if both somehow exist
        status = "occupied" if r["status"] == "paid" else "held"
        if result.get(r["slot_id"]) != "occupied":
            result[r["slot_id"]] = status
    return result


def slot_status(conn, slot_id: str) -> str:
    return blocking_tickets(conn, {slot_id}).get(slot_id, "available")


def ticket_to_dict(row) -> dict:
    created = parse(row["created_at"])
    data = {
        "id": row["id"],
        "slot_id": row["slot_id"],
        "lot_name": row["lot_name"],
        "level": row["level"],
        "plate": row["plate"],
        "hours": row["hours"],
        "amount": row["amount"],
        "currency": CURRENCY,
        "status": row["status"],
        "created_at": row["created_at"],
        "starts_at": row["starts_at"],
        "ends_at": row["ends_at"],
        "payment_method": row["payment_method"],
    }
    if row["status"] == "pending":
        data["hold_expires_at"] = iso(created + timedelta(minutes=HOLD_MINUTES))
    return data


TICKET_QUERY = """
SELECT t.*, l.name AS lot_name, s.level AS level
FROM tickets t
JOIN slots s ON s.id = t.slot_id
JOIN lots l ON l.id = s.lot_id
"""
