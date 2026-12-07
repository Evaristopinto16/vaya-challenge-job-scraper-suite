import { Queue } from 'bullmq';
import { connection, QUEUE_NAME } from './connection.js';

export const queue = new Queue(QUEUE_NAME, { connection });

export const SOURCES = [
  { platform: 'greenhouse', companyName: 'Stripe', source: { token: 'stripe', companyName: 'Stripe' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'lever', companyName: 'Spotify', source: { token: 'spotify', companyName: 'Spotify' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'ashby', companyName: 'OpenAI', source: { token: 'openai', companyName: 'OpenAI' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'workable', companyName: 'Hugging Face', source: { token: 'huggingface', companyName: 'Hugging Face' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'smartrecruiters', companyName: 'Bosch', source: { token: 'BoschGroup', companyName: 'Bosch' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'recruitee', companyName: 'bunq', source: { token: 'bunq', companyName: 'bunq' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'recruitee', companyName: 'Channable', source: { token: 'channable', companyName: 'Channable' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'recruitee', companyName: 'Vandebron', source: { token: 'vandebron', companyName: 'Vandebron' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'jobartis', companyName: 'Jobartis', source: { maxPages: 2, companyName: 'Jobartis' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'kambawork', companyName: 'KambaWork', source: { companyName: 'KambaWork' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'angoemprego', companyName: 'Ango Emprego', source: { maxJobs: 36, companyName: 'Ango Emprego' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'sepe', companyName: 'SEPE', source: { maxPages: 30, maxJobs: 148, companyName: 'SEPE' }, every: 6 * 60 * 60 * 1000 },
  { platform: 'jobs-wordpress-net', companyName: 'WordPress Jobs', source: { url: 'https://jobs.wordpress.net/', companyName: 'WordPress Jobs' }, every: 6 * 60 * 60 * 1000 },
];

export async function scheduleAll() {
  for (const s of SOURCES) {
    await queue.add('fetch', { platform: s.platform, companyName: s.companyName, source: s.source }, {
      jobId: `fetch:${s.platform}:${s.companyName}`,
      repeat: { every: s.every },
      removeOnComplete: 100,
      removeOnFail: 100,
    });
    console.log(`[scheduler] agendado ${s.platform} / ${s.companyName}`);
  }
}
