import { RecruiteeConnector } from '../src/connectors/ats/recruitee.js';

const c = new RecruiteeConnector();
const jobs = await c.listJobs({ token: 'bunq', companyName: 'bunq' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);