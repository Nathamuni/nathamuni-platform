-- Patashala needs board (/patashala). Posts are public at once; the owner verifies/hides from Telegram.
CREATE TABLE IF NOT EXISTS patashala (
  id TEXT PRIMARY KEY, at TEXT NOT NULL, expires_at TEXT NOT NULL,
  name TEXT NOT NULL, contact_name TEXT NOT NULL, phone TEXT NOT NULL,
  place TEXT NOT NULL, address TEXT NOT NULL, lat REAL, lng REAL, students INTEGER,
  needs TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0, ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS patashala_live ON patashala (hidden, expires_at, at);
