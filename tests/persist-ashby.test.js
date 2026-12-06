import 'dotenv/config';
import { AshbyConnector } from '../src/connectors/ats/ashby.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closePool } from '../src/db/pool.js';

const c = new AshbyConnector();
const raw = await c.listJobs({ token: 'openai', companyName: 'OpenAI' });
const jobs = raw.map(normalizeJob);
console.log(`Ashby normalizadas: ${jobs.length}`);
console.log(await persistBatch({ platform: 'ashby', companyName: 'OpenAI', jobs }));
await closePool();
