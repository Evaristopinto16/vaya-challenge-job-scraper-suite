import { AshbyConnector } from '../src/connectors/ats/ashby.js';
const c = new AshbyConnector();
const jobs = await c.listJobs({ token: 'openai', companyName: 'OpenAI' });
console.log(`Ashby Total: ${jobs.length}`);
console.log(jobs[0]);
