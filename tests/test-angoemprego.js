import { AngoEmpregoConnector } from '../src/connectors/boards/angoemprego.js';

const c = new AngoEmpregoConnector();
const jobs = await c.listJobs({ maxJobs: 5, companyName: 'Ango Emprego' });

console.log(`Total: ${jobs.length}`);
console.log(jobs[0]);