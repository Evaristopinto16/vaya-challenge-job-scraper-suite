import { createHash } from 'node:crypto';
import { RawJobSchema } from '../schemas/job.js';

function normalizeText(s) {
  return (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function normalizeJob(raw) {
  const job = RawJobSchema.parse(raw);

  const hashInput = [
    normalizeText(job.title),
    normalizeText(job.company),
    normalizeText(job.location),
    normalizeText(job.description),
  ].join('|');

  const contentHash = createHash('sha256').update(hashInput).digest('hex');

  return { ...job, contentHash };
}  //src/pipeline/persister.js