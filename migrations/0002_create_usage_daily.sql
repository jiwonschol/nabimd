-- Daily totals of how far people get: no visitor id, no IP, no text.
-- `day` is the Korean calendar date (UTC+9), the day Jiwon reads them in.
CREATE TABLE usage_daily (
  day TEXT NOT NULL CHECK (length(day) = 10),
  event TEXT NOT NULL CHECK (event IN ('page_view', 'run_start', 'run_complete')),
  count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (day, event)
);
