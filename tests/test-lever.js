import { LeverConnector } from '../src/connectors/ats/lever.js';

const c = new LeverConnector();
const jobs = await c.listJobs({ token: 'spotify', companyName: 'Spotify' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);