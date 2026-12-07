import 'dotenv/config';
import { JobartisConnector } from '../src/connectors/boards/jobartis.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new JobartisConnector();
const raw = await c.listJobs({ maxPages: 2, companyName: 'Jobartis' });
const jobs = raw.map(normalizeJob);
console.log(`Jobartis normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'jobartis', companyName: 'Jobartis', jobs }));
await closePool();
