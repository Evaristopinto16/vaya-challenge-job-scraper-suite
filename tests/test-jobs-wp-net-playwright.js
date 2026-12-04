import { JobsWordPressNetConnector } from '../src/connectors/boards/jobs-wordpress-net.js';

const c = new JobsWordPressNetConnector();
const jobs = await c.listJobs({
  url: 'https://jobs.wordpress.net/',
  companyName: 'WordPress Jobs',
});

console.log(`Vagas via Playwright: ${jobs.length}`);
console.log(jobs[0]);