import 'dotenv/config';
import { RecruiteeConnector } from '../src/connectors/ats/recruitee.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new RecruiteeConnector();
const raw = await c.listJobs({ token: 'vandebron', companyName: 'Vandebron' });
const jobs = raw.map(normalizeJob);
console.log(`Vandebron normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'recruitee', companyName: 'Vandebron', jobs }));
await closePool();
