-- A stale editor must abort the whole D1 batch, including any asset replacements.
ALTER TABLE portfolio ADD COLUMN revision INTEGER NOT NULL DEFAULT 0 CHECK(revision >= 0);
