import { JobartisConnector } from '../src/connectors/boards/jobartis.js';

const c = new JobartisConnector();
const jobs = await c.listJobs({ maxPages: 1, companyName: 'Jobartis' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);