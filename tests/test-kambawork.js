import { KambaWorkConnector } from '../src/connectors/boards/kambawork.js';

const c = new KambaWorkConnector();
const jobs = await c.listJobs({ companyName: 'KambaWork' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);