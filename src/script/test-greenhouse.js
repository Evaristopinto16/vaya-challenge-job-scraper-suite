import { GreenhouseConnector } from '../connectors/ats/greenhouse.js';

const c = new GreenhouseConnector();
const jobs = await c.listJobs({ token: 'stripe', companyName: 'Stripe' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);