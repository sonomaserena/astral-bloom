-- Astral Bloom shared gardens. Only created when someone taps "Invite them".
-- Keys are stored as SHA-256 hashes; the links themselves are never stored.
CREATE TABLE IF NOT EXISTS gardens (
  id TEXT PRIMARY KEY,
  owner_hash TEXT NOT NULL,
  guest_hash TEXT,
  births TEXT NOT NULL,          -- JSON: {a, b} as entered (names, dates, times, place index)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS people (
  garden_id TEXT NOT NULL,
  who TEXT NOT NULL,             -- 'A' (who entered the births) or 'B' (who was invited)
  look TEXT,                     -- JSON
  pos TEXT,                      -- JSON: {space, p:[x,y,z]}
  seen_at INTEGER,
  PRIMARY KEY (garden_id, who)
);
CREATE TABLE IF NOT EXISTS found (
  garden_id TEXT NOT NULL,
  kind TEXT NOT NULL,            -- 'page' (bond book) or 'jot' (field journal)
  item TEXT NOT NULL,
  who TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (garden_id, kind, item)
);
CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY,
  garden_id TEXT NOT NULL,
  from_who TEXT NOT NULL,
  kind TEXT NOT NULL,            -- berry | flower | stone | letter
  note TEXT,
  space TEXT NOT NULL,           -- out | A | B
  pos TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  opened_at INTEGER
);
CREATE INDEX IF NOT EXISTS gifts_by_garden ON gifts (garden_id);
