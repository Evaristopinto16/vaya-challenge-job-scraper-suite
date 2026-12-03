CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS jobs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_platform  TEXT NOT NULL,
  source_url       TEXT NOT NULL,
  apply_url        TEXT,
  title            TEXT NOT NULL,
  company          TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  location         TEXT,
  salary_raw       TEXT,
  employment_type  TEXT,
  remote           BOOLEAN,
  posted_at        TIMESTAMPTZ,
  content_hash     TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'open'
                   CHECK (status IN ('open','stale','closed','unknown')),
  first_seen_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_checked_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (source_platform, source_url)
);

CREATE INDEX IF NOT EXISTS idx_jobs_status   ON jobs (status);
CREATE INDEX IF NOT EXISTS idx_jobs_company  ON jobs (company);
CREATE INDEX IF NOT EXISTS idx_jobs_platform ON jobs (source_platform);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs (location);