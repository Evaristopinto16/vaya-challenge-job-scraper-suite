import { WpJobManagerConnector } from '../connectors/boards/wp-job-manager.js';

const c = new WpJobManagerConnector();

// Substitua por um board real que use WP Job Manager
const jobs = await c.listJobs({
  url: 'https://jobs.wordpress.net/',
  companyName: 'WordPress Jobs',
});

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);