-- A successful login replaces the previous session for the sole owner.
CREATE TABLE admin_session (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  digest TEXT NOT NULL,
  expires INTEGER NOT NULL,
  idle_until INTEGER NOT NULL
) STRICT;

CREATE TABLE login_limits (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  until_ms INTEGER NOT NULL
) STRICT;
CREATE INDEX login_limit_expiry ON login_limits(until_ms);
