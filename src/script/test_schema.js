import { RawJobSchema, JobStatus } from '../schemas/job.js';

const ok = RawJobSchema.parse({
  sourcePlatform: 'greenhouse',
  sourceUrl: 'https://boards.greenhouse.io/stripe/jobs/123',
  applyUrl: 'https://boards.greenhouse.io/stripe/jobs/123',
  title: 'Software Engineer',
  company: 'Stripe',
  description: 'Build payments infrastructure.',
  location: 'Remote',
  salaryRaw: null,
  employmentType: 'Full-time',
  remote: true,
  postedAt: '2026-11-01T00:00:00Z',
});

console.log('OK:', ok);
console.log('Status disponíveis:', JobStatus);

// Deve falhar: title vazio
try {
  RawJobSchema.parse({ ...ok, title: '' });
} catch (e) {
  console.log('Falha esperada:', e.issues[0].message);
}