CREATE TABLE IF NOT EXISTS fetch_failures (
  id          BIGSERIAL PRIMARY KEY,
  platform    TEXT NOT NULL,
  reason      TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fetch_failures_platform ON fetch_failures (platform, occurred_at DESC);