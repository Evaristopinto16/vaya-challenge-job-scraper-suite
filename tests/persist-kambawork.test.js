import 'dotenv/config';
import { KambaWorkConnector } from '../src/connectors/boards/kambawork.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new KambaWorkConnector();
const raw = await c.listJobs({ companyName: 'KambaWork' });
const jobs = raw.map(normalizeJob);
console.log(`KambaWork normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'kambawork', companyName: 'KambaWork', jobs }));
await closePool();
