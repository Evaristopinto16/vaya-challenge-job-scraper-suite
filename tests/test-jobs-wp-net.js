import { readFileSync } from 'node:fs';
import { JobsWordPressNetConnector } from '../src/connectors/boards/jobs-wordpress-net.js';

const html = readFileSync(new URL('./fixtures/jobs-wp.html', import.meta.url), 'utf8');
const c = new JobsWordPressNetConnector();
const source = { url: 'https://jobs.wordpress.net/', companyName: 'WordPress Jobs' };

const jobs = c.parseHtml(html, source);
console.log(`Vagas parseadas do fixture: ${jobs.length}`);
console.log(jobs[0]);
