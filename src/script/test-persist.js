import { GreenhouseConnector } from '../connectors/ats/greenhouse.js';
import { normalizeJob } from '../pipeline/normalizer.js';
import { persistBatch } from '../pipeline/persister.js';

const c = new GreenhouseConnector();
const raw = await c.listJobs({ token: 'stripe', companyName: 'Stripe' });
const jobs = raw.map(normalizeJob);

console.log(`Vagas normalizadas: ${jobs.length}`);

const result = await persistBatch({
  platform: 'greenhouse',
  companyName: 'Stripe',
  jobs,
});

console.log(result);//src/connectors/boards/wp-job-manager.js