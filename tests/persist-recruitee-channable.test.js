import 'dotenv/config';
import { RecruiteeConnector } from '../src/connectors/ats/recruitee.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new RecruiteeConnector();
const raw = await c.listJobs({ token: 'channable', companyName: 'Channable' });
const jobs = raw.map(normalizeJob);
console.log(`Channable normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'recruitee', companyName: 'Channable', jobs }));
await closePool();
