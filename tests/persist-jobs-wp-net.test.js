import { readFileSync } from 'node:fs';
import { JobsWordPressNetConnector } from '../src/connectors/boards/jobs-wordpress-net.js';
import { normalizeJob } from '../src/pipeline/normalizer.js';
import { persistBatch } from '../src/pipeline/persister.js';

const html = readFileSync(new URL('./fixtures/jobs-wp.html', import.meta.url), 'utf8');
const c = new JobsWordPressNetConnector();
const source = { url: 'https://jobs.wordpress.net/', companyName: 'WordPress Jobs' };

const jobs = c.parseHtml(html, source).map(normalizeJob);
console.log(`Normalizadas: ${jobs.length}`);

const result = await persistBatch({
  platform: 'jobs-wordpress-net',
  companyName: 'WordPress Jobs',
  jobs,
});
console.log(result);