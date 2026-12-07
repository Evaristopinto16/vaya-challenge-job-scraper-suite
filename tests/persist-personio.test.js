import 'dotenv/config';
import { PersonioConnector } from '../src/connectors/ats/personio.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new PersonioConnector();
const raw = await c.listJobs({ token: 'dfb', companyName: 'DFB' });
const jobs = raw.map(normalizeJob);
console.log(`Personio normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'personio', companyName: 'DFB', jobs }));
await closePool();
