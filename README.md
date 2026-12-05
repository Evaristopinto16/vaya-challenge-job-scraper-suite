cat > README.md << 'EOF'
# Job Board Indexer

A continuously updated, searchable index of job listings across applicant tracking systems (ATS) and job board platforms. Built for the Vaya "Build a Job Board Indexer" challenge.

## What it does

- **Collects** jobs from ATS platforms (API) and job boards (scraping / headless browser).
- **Normalizes** every listing into a single canonical schema (validated with Zod).
- **Persists** with change detection (`contentHash`), first-seen / last-checked timestamps, and a state machine (`open` → `stale` → `closed`).
- **Deduplicates** the same opening across sources, preserving each source link.
- **Schedules** refreshes with BullMQ (Redis) and records fetch failures without closing jobs.
- **Exposes** a searchable REST API with pagination and filters (keyword, company, location, status, platform).

## Architecture
Scheduler (BullMQ) → Worker (BullMQ) → Connectors (API/scrape)
↓
Normalizer (Zod + hash)
↓
Persister (Postgres)
↓
Deduper (canonical_id)
↓
REST API (Fastify)


## Quick start

```bash
# 1. Infra
cp .env.example .env
docker compose up -d

# 2. Dependencies
npm install
npx playwright install chromium

# 3. Migrations
for f in src/db/migrations/*.sql; do
  docker compose exec -T postgres psql -U postgres -d jobindex < "$f"
done

# 4. Run
npm run worker    # scheduler + worker
npm run api       # REST API on http://localhost:3000
npm run dedupe    # group duplicates (idempotent)