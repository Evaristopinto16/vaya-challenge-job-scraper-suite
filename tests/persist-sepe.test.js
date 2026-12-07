import 'dotenv/config';
import { SepeConnector } from '../src/connectors/boards/sepe.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new SepeConnector();
const raw = await c.listJobs({ maxPages: 30, maxJobs: 148, companyName: 'SEPE' });
const jobs = raw.map(normalizeJob);
console.log(`SEPE normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'sepe', companyName: 'SEPE', jobs }));
await closePool();