import { Worker } from 'bullmq';
import { connection, QUEUE_NAME } from './connection.js';
import { getConnector } from './registry.js';
import { normalizeJob } from '../pipeline/normalizer.js';
import { persistBatch, recordFetchFailure } from '../pipeline/persister.js';
import { closeBrowser } from '../pipeline/browser.js';

export function startWorker() {
  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const { platform, companyName, source } = job.data;
      console.log(`[worker] processando ${platform} / ${companyName}`);

      try {
        const connector = getConnector(platform);
        const raw = await connector.listJobs(source);
        const jobs = raw.map(normalizeJob);

        const result = await persistBatch({ platform, companyName, jobs });
        console.log(`[worker] ${platform}:`, result);
        return result;
      } catch (err) {
        console.error(`[worker] falha em ${platform}:`, err.message);
        // Falha de fetch NÃO fecha vagas — só registra
        await recordFetchFailure({ platform, reason: err.message });
        throw err; // deixa o BullMQ fazer retry
      }
    },
    {
      connection,
      concurrency: 2,
    }
  );

  worker.on('completed', (job) => {
    console.log(`[worker] job ${job.id} concluído`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[worker] job ${job?.id} falhou:`, err.message);
  });

  return worker;
}

// Fecha o browser no shutdown
process.on('SIGTERM', async () => {
  await closeBrowser();
  process.exit(0);
});