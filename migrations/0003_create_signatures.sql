-- One carved line per row: initials and a short message, like an arcade
-- high-score table. Others see a row only once a model sets it 'approved'.
-- No IP address or visitor id is stored.
CREATE TABLE signatures (
  id TEXT PRIMARY KEY,
  initials TEXT NOT NULL CHECK (length(initials) <= 16),
  -- SQLite counts code points; 240 matches SIGNATURE_MESSAGE_MAX_CODE_POINTS.
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 240),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  created_at INTEGER NOT NULL,
  checked_at INTEGER
);

CREATE INDEX signatures_board ON signatures (status, created_at);
