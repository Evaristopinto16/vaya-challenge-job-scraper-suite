import 'dotenv/config';
import { startWorker } from '../queue/worker.js';
import { scheduleAll } from '../queue/scheduler.js';

const worker = startWorker();
await scheduleAll();

console.log('[start] worker e scheduler rodando. Ctrl+C para sair.');

process.on('SIGINT', async () => {
  console.log('\n[start] encerrando...');
  await worker.close();
  process.exit(0);
});