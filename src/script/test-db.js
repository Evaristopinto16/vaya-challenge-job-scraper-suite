import { query, closePool } from '../db/pool.js';
import { randomUUID } from 'node:crypto';

const id = randomUUID();

await query(
  `INSERT INTO jobs
     (id, source_platform, source_url, apply_url, title, company, description,
      location, salary_raw, employment_type, remote, posted_at, content_hash, status)
   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
   ON CONFLICT (source_platform, source_url) DO NOTHING`,
  [
    id, 'greenhouse', 'https://example.com/job/1', 'https://example.com/job/1',
    'Test Engineer', 'Acme', 'desc', 'Remote', null, 'Full-time', true,
    new Date(), 'hash-test-1', 'open',
  ]
);

const res = await query(
  'SELECT id, title, status FROM jobs WHERE source_url = $1',
  ['https://example.com/job/1']
);
console.log(res.rows);

await closePool();
//src/script/test-persist.js