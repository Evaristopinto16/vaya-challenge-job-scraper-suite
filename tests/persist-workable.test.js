import 'dotenv/config';
import { WorkableConnector } from '../src/connectors/ats/workable.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new WorkableConnector();
const raw = await c.listJobs({ token: 'huggingface', companyName: 'Hugging Face' });
const jobs = raw.map(normalizeJob);
console.log(`Workable normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'workable', companyName: 'Hugging Face', jobs }));
await closePool();
