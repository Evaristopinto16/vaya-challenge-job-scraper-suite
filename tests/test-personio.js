import { PersonioConnector } from '../src/connectors/ats/personio.js';

const c = new PersonioConnector();
const jobs = await c.listJobs({ token: 'dfb', companyName: 'DFB' });
console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);