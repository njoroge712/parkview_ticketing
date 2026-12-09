"""Shapes of the data the API accepts and returns."""
from typing import Literal, Optional

from pydantic import BaseModel, Field

SlotType = Literal["standard", "compact", "ev", "accessible"]
SlotStatus = Literal["available", "held", "occupied"]
TicketStatus = Literal["pending", "paid", "cancelled"]
PaymentMethod = Literal["mobile_money", "card"]


class Lot(BaseModel):
    id: str
    name: str
    address: str
    levels: list[int]
    total_slots: int
    available_slots: int


class Slot(BaseModel):
    id: str
    level: int
    row: str
    number: int
    type: SlotType
    status: SlotStatus
    hourly_rate: int


class TicketCreate(BaseModel):
    slot_id: str
    plate: str = Field(min_length=2, max_length=12)
    hours: int = Field(ge=1, le=24)


class PaymentRequest(BaseModel):
    method: PaymentMethod


class Ticket(BaseModel):
    id: str
    slot_id: str
    lot_name: str
    level: int
    plate: str
    hours: int
    amount: int
    currency: str
    status: TicketStatus
    created_at: str
    hold_expires_at: Optional[str] = None
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    payment_method: Optional[PaymentMethod] = None
