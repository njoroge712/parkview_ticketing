"""App-wide settings. Change prices, currency and timings here."""
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "parking.db"

CURRENCY = "RWF"

# Price per hour for each slot type
HOURLY_RATES = {
    "standard": 500,
    "compact": 400,
    "ev": 700,        # electric vehicle charging bay
    "accessible": 300,
}

# How long an unpaid booking holds a slot before it is released
HOLD_MINUTES = 10

MAX_HOURS = 24

# Front-end dev server address, allowed to call the API
CORS_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
