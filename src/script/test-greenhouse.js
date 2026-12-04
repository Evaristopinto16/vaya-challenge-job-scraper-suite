import { GreenhouseConnector } from '../connectors/ats/greenhouse.js';

const c = new GreenhouseConnector();
const jobs = await c.listJobs({ token: 'stripe', companyName: 'Stripe' });

console.log(`Total: ${jobs.length}`);
console.log({
  title: jobs[0].title,
  company: jobs[0].company,
  location: jobs[0].location,
  postedAt: jobs[0].postedAt,
  descriptionPreview: jobs[0].description.slice(0, 120),
});//src/db/migrations/