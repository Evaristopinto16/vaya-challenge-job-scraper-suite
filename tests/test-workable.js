import { WorkableConnector } from '../src/connectors/ats/workable.js';
const c = new WorkableConnector();
const jobs = await c.listJobs({ token: 'huggingface', companyName: 'Hugging Face' });
console.log(`Workable Total: ${jobs.length}`);
console.log(jobs[0]);
