"""Endpoints for booking a slot, paying, and looking up tickets.

Payment is simulated: no money moves. Swap `process_payment` for a real
provider (e.g. MTN MoMo or a card gateway) later.
"""
from datetime import timedelta

from fastapi import APIRouter, HTTPException

from ..db import get_conn
from ..schemas import PaymentRequest, Ticket, TicketCreate
from ..services import (
    TICKET_QUERY, iso, new_ticket_id, now_utc, parse, price_for,
    slot_status, ticket_to_dict,
)
from ..config import HOLD_MINUTES

router = APIRouter(prefix="/api/tickets", tags=["tickets"])


def fetch_ticket(conn, ticket_id: str):
    row = conn.execute(TICKET_QUERY + " WHERE t.id = ?", (ticket_id.upper(),)).fetchone()
    if not row:
        raise HTTPException(404, "Ticket not found")
    return row


def process_payment(method: str, amount: int) -> bool:
    """Placeholder for a real payment provider. Always succeeds."""
    return True


@router.post("", response_model=Ticket, status_code=201)
def create_ticket(body: TicketCreate):
    """Hold a slot for the driver while they pay."""
    with get_conn() as conn:
        slot = conn.execute("SELECT * FROM slots WHERE id = ?", (body.slot_id,)).fetchone()
        if not slot:
            raise HTTPException(404, "Slot not found")
        if slot_status(conn, slot["id"]) != "available":
            raise HTTPException(409, "That slot was just taken. Pick another one.")
        ticket_id = new_ticket_id()
        conn.execute(
            """INSERT INTO tickets (id, slot_id, plate, hours, amount, status, created_at)
               VALUES (?, ?, ?, ?, ?, 'pending', ?)""",
            (ticket_id, slot["id"], body.plate.strip().upper(), body.hours,
             price_for(slot["type"], body.hours), iso(now_utc())),
        )
        return ticket_to_dict(fetch_ticket(conn, ticket_id))


@router.post("/{ticket_id}/pay", response_model=Ticket)
def pay_ticket(ticket_id: str, body: PaymentRequest):
    with get_conn() as conn:
        t = fetch_ticket(conn, ticket_id)
        if t["status"] == "paid":
            raise HTTPException(400, "This ticket is already paid")
        if t["status"] == "cancelled":
            raise HTTPException(400, "This ticket was cancelled")
        if now_utc() > parse(t["created_at"]) + timedelta(minutes=HOLD_MINUTES):
            conn.execute("UPDATE tickets SET status = 'cancelled' WHERE id = ?", (t["id"],))
            raise HTTPException(410, "The hold on this slot expired. Please book again.")
        if not process_payment(body.method, t["amount"]):
            raise HTTPException(402, "Payment failed")
        start = now_utc()
        conn.execute(
            """UPDATE tickets SET status = 'paid', starts_at = ?, ends_at = ?,
               payment_method = ? WHERE id = ?""",
            (iso(start), iso(start + timedelta(hours=t["hours"])), body.method, t["id"]),
        )
        return ticket_to_dict(fetch_ticket(conn, t["id"]))


@router.post("/{ticket_id}/cancel", response_model=Ticket)
def cancel_ticket(ticket_id: str):
    with get_conn() as conn:
        t = fetch_ticket(conn, ticket_id)
        if t["status"] != "pending":
            raise HTTPException(400, "Only unpaid bookings can be cancelled")
        conn.execute("UPDATE tickets SET status = 'cancelled' WHERE id = ?", (t["id"],))
        return ticket_to_dict(fetch_ticket(conn, t["id"]))


@router.get("/{ticket_id}", response_model=Ticket)
def get_ticket(ticket_id: str):
    with get_conn() as conn:
        return ticket_to_dict(fetch_ticket(conn, ticket_id))
