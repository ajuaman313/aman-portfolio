-- Fixed-size parts cap total storage without a cross-row SUM trigger.
CREATE TABLE asset_parts (
  stage TEXT NOT NULL REFERENCES portfolio(stage) ON DELETE CASCADE,
  slot TEXT NOT NULL CHECK(slot IN ('portrait','resume')),
  mime TEXT NOT NULL,
  part INTEGER NOT NULL,
  size INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY(stage,slot,part),
  CHECK (part >= 0 AND part*500000 < size),
  CHECK (length(data) = min(500000,size-part*500000)),
  CHECK (
    (slot='resume' AND mime='application/pdf' AND size BETWEEN 8 AND 10000000
      AND (part>0 OR substr(data,1,5)=x'255044462D'))
    OR (slot='portrait' AND mime='image/png' AND size BETWEEN 24 AND 5000000
      AND (part>0 OR substr(data,1,8)=x'89504E470D0A1A0A'))
    OR (slot='portrait' AND mime='image/jpeg' AND size BETWEEN 4 AND 5000000
      AND (part>0 OR substr(data,1,3)=x'FFD8FF'))
  )
) STRICT;

-- The original schema allowed at most three parts per file.
INSERT INTO asset_parts(stage,slot,mime,part,size,data)
SELECT stage,slot,mime,part,length(data),substr(data,part*500000+1,500000)
FROM assets CROSS JOIN (SELECT 0 AS part UNION ALL SELECT 1 UNION ALL SELECT 2)
WHERE part*500000 < length(data);

DROP TABLE assets;
ALTER TABLE asset_parts RENAME TO assets;
