"""SQLite database: connection helper and table setup."""
import sqlite3
from contextlib import contextmanager

from .config import DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS lots (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    address     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS slots (
    id          TEXT PRIMARY KEY,          -- e.g. "A-L1-B03"
    lot_id      TEXT NOT NULL REFERENCES lots(id),
    level       INTEGER NOT NULL,          -- floor number
    row_label   TEXT NOT NULL,             -- e.g. "B"
    number      INTEGER NOT NULL,          -- position in the row
    type        TEXT NOT NULL              -- standard | compact | ev | accessible
);

CREATE TABLE IF NOT EXISTS tickets (
    id            TEXT PRIMARY KEY,
    slot_id       TEXT NOT NULL REFERENCES slots(id),
    plate         TEXT NOT NULL,
    hours         INTEGER NOT NULL,
    amount        INTEGER NOT NULL,
    status        TEXT NOT NULL,           -- pending | paid | cancelled
    created_at    TEXT NOT NULL,           -- ISO time, UTC
    starts_at     TEXT,                    -- set when paid
    ends_at       TEXT,
    payment_method TEXT
);
"""


@contextmanager
def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_conn() as conn:
        conn.executescript(SCHEMA)
