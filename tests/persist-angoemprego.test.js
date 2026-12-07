import 'dotenv/config';
import { AngoEmpregoConnector } from '../src/connectors/boards/angoemprego.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new AngoEmpregoConnector();
const raw = await c.listJobs({ maxJobs: 36, companyName: 'Ango Emprego' });
const jobs = raw.map(normalizeJob);
console.log(`Ango Emprego normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'angoemprego', companyName: 'Ango Emprego', jobs }));
await closePool();
