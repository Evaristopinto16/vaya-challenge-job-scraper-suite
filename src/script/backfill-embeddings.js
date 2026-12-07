import 'dotenv/config';
import { query, closePool } from '../db/pool.js';
import { generatePassageEmbedding } from '../pipeline/embedder.js';

async function backfill() {
  console.log('[backfill] a procurar vagas sem embedding...');

  const { rows } = await query(`
    SELECT id, title, description
    FROM jobs
    WHERE embedding IS NULL
      AND description IS NOT NULL
      AND description != ''
    LIMIT 50
  `);

  if (rows.length === 0) {
    console.log('[backfill] todas as vagas já têm embedding. Fim.');
    return;
  }

  console.log(`[backfill] a processar ${rows.length} vagas...`);

  for (const job of rows) {
    try {
      const text = `${job.title}\n\n${job.description}`;
      const embedding = await generatePassageEmbedding(text);

      const vectorStr = `[${embedding.join(',')}]`;

      await query(
        `UPDATE jobs SET embedding = $1::vector WHERE id = $2`,
        [vectorStr, job.id]
      );

      console.log(`  ✓ ${job.title.slice(0, 50)}...`);
    } catch (err) {
      console.error(`  ✗ falha em ${job.id}:`, err.message);
    }

    await new Promise((r) => setTimeout(r, 100));
  }

  console.log('[backfill] lote concluído. Corre o script novamente para processar mais.');
}

backfill()
  .catch(console.error)
  .finally(() => closePool());