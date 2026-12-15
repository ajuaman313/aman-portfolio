-- One complete, bounded portfolio per state. Readers never assemble mixed revisions.
CREATE TABLE portfolio (
  stage TEXT PRIMARY KEY CHECK(stage IN ('draft','published')),
  document TEXT NOT NULL CHECK(json_valid(document) AND length(CAST(document AS BLOB)) <= 500000)
) STRICT;

CREATE TABLE assets (
  stage TEXT NOT NULL REFERENCES portfolio(stage) ON DELETE CASCADE,
  slot TEXT NOT NULL CHECK(slot IN ('portrait','resume')),
  mime TEXT NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY(stage, slot),
  CHECK (
    (slot='resume' AND mime='application/pdf' AND length(data) BETWEEN 8 AND 1500000
      AND substr(data,1,5)=x'255044462D')
    OR (slot='portrait' AND mime='image/png' AND length(data) BETWEEN 24 AND 500000
      AND substr(data,1,8)=x'89504E470D0A1A0A')
    OR (slot='portrait' AND mime='image/jpeg' AND length(data) BETWEEN 4 AND 500000
      AND substr(data,1,3)=x'FFD8FF')
  )
) STRICT;
