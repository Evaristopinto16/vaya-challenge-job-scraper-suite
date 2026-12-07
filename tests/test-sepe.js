import { SepeConnector } from '../src/connectors/boards/sepe.js';

const c = new SepeConnector();
const jobs = await c.listJobs({ maxJobs: 5, companyName: 'SEPE' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);