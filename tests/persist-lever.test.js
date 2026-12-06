import 'dotenv/config';
import { LeverConnector } from '../src/connectors/ats/lever.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new LeverConnector();
const raw = await c.listJobs({ token: 'spotify', companyName: 'Spotify' });
const jobs = raw.map(normalizeJob);

console.log(`Normalizadas: ${jobs.length}`);
const result = await persistBatch({ platform: 'lever', companyName: 'Spotify', jobs });
console.log(result);

await closePool();
