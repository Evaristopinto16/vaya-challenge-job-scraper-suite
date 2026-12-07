import { SmartRecruitersConnector } from '../src/connectors/ats/smartrecruiters.js';

const c = new SmartRecruitersConnector();
const jobs = await c.listJobs({ token: 'BoschGroup', companyName: 'Bosch' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);