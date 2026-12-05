ALTER TABLE jobs ADD COLUMN IF NOT EXISTS canonical_id UUID REFERENCES jobs(id);
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_canonical BOOLEAN NOT NULL DEFAULT true;
CREATE INDEX IF NOT EXISTS idx_jobs_canonical ON jobs(canonical_id);
CREATE INDEX IF NOT EXISTS idx_jobs_company_title ON jobs(company, title);
