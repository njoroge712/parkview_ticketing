"""Entry point for the API.  Run with:  uvicorn app.main:app --reload"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import CORS_ORIGINS, CURRENCY, HOLD_MINUTES, HOURLY_RATES, MAX_HOURS
from .routes import lots, tickets
from .seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed()  # creates tables and demo data the first time
    yield


app = FastAPI(title="Parking Ticketing API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(lots.router)
app.include_router(tickets.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/config")
def public_config():
    """Settings the front end needs to show prices and limits."""
    return {
        "currency": CURRENCY,
        "hourly_rates": HOURLY_RATES,
        "hold_minutes": HOLD_MINUTES,
        "max_hours": MAX_HOURS,
    }
