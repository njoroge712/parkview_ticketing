"""Endpoints for parking lots and their slots."""
from typing import Optional

from fastapi import APIRouter, HTTPException

from ..config import HOURLY_RATES
from ..db import get_conn
from ..schemas import Lot, Slot
from ..services import blocking_tickets

router = APIRouter(prefix="/api/lots", tags=["lots"])


@router.get("", response_model=list[Lot])
def list_lots():
    with get_conn() as conn:
        blocked = blocking_tickets(conn)
        lots = []
        for lot in conn.execute("SELECT * FROM lots ORDER BY name").fetchall():
            slots = conn.execute(
                "SELECT id, level FROM slots WHERE lot_id = ?", (lot["id"],)
            ).fetchall()
            levels = sorted({s["level"] for s in slots})
            free = sum(1 for s in slots if s["id"] not in blocked)
            lots.append(Lot(
                id=lot["id"], name=lot["name"], address=lot["address"],
                levels=levels, total_slots=len(slots), available_slots=free,
            ))
        return lots


@router.get("/{lot_id}/slots", response_model=list[Slot])
def list_slots(lot_id: str, level: Optional[int] = None):
    with get_conn() as conn:
        if not conn.execute("SELECT 1 FROM lots WHERE id = ?", (lot_id,)).fetchone():
            raise HTTPException(404, "Lot not found")
        sql = "SELECT * FROM slots WHERE lot_id = ?"
        params: list = [lot_id]
        if level is not None:
            sql += " AND level = ?"
            params.append(level)
        sql += " ORDER BY level, row_label, number"
        rows = conn.execute(sql, params).fetchall()
        blocked = blocking_tickets(conn)
        return [
            Slot(
                id=r["id"], level=r["level"], row=r["row_label"], number=r["number"],
                type=r["type"], status=blocked.get(r["id"], "available"),
                hourly_rate=HOURLY_RATES[r["type"]],
            )
            for r in rows
        ]
