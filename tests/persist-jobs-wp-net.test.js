import 'dotenv/config';
import { JobsWordPressNetConnector } from '../src/connectors/boards/jobs-wordpress-net.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';
import { closeBrowser } from '../src/pipeline/browser.js';

const c = new JobsWordPressNetConnector();
const source = { url: 'https://jobs.wordpress.net/', companyName: 'WordPress Jobs' };

console.log('A buscar vagas ao vivo (com descrição)...');
const raw = await c.listJobs(source);
const jobs = raw.map(normalizeJob);

console.log(`Normalizadas: ${jobs.length}`);
console.log('Exemplo de descrição:', jobs[0].description.slice(0, 120));

const result = await persistBatch({
  platform: 'jobs-wordpress-net',
  companyName: 'WordPress Jobs',
  jobs,
});

console.log(result);
await closeBrowser();