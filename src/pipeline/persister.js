import { query } from '../db/pool.js';

const CLOSE_THRESHOLD = 3;

/**
 * Persiste um lote de vagas de UMA fonte (sourceUrl base da plataforma).
 * - Atualiza last_checked_at de todas as vagas da fonte
 * - Se contentHash mudou, atualiza os campos e zera miss_count
 * - Vagas que não vieram no lote: incrementa miss_count; se >= CLOSE_THRESHOLD, status=closed
 */
export async function persistBatch({ platform, companyName, jobs }) {
  let inserted = 0;
  let updated = 0;
  let unchanged = 0;
  const seenUrls = [];

  for (const job of jobs) {
    seenUrls.push(job.sourceUrl);

    const res = await query(
      `INSERT INTO jobs
         (source_platform, source_url, apply_url, title, company, description,
          location, salary_raw, employment_type, remote, posted_at,
          content_hash, status, first_seen_at, last_checked_at, miss_count)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'open',now(),now(),0)
       ON CONFLICT (source_platform, source_url) DO UPDATE SET
         apply_url       = EXCLUDED.apply_url,
         title           = EXCLUDED.title,
         company         = EXCLUDED.company,
         description     = EXCLUDED.description,
         location        = EXCLUDED.location,
         salary_raw      = EXCLUDED.salary_raw,
         employment_type = EXCLUDED.employment_type,
         remote          = EXCLUDED.remote,
         posted_at       = EXCLUDED.posted_at,
         last_checked_at = now(),
         miss_count      = 0,
         status          = 'open',
         content_hash    = EXCLUDED.content_hash
       WHERE jobs.content_hash IS DISTINCT FROM EXCLUDED.content_hash
       RETURNING (xmax = 0) AS inserted, content_hash`,
      [
        job.sourcePlatform, job.sourceUrl, job.applyUrl, job.title, job.company,
        job.description, job.location, job.salaryRaw, job.employmentType,
        job.remote, job.postedAt, job.contentHash,
      ]
    );

    if (res.rowCount === 0) {
      // conflito, mas hash igual → só atualiza last_checked_at
      await query(
        `UPDATE jobs SET last_checked_at = now(), miss_count = 0, status = 'open'
         WHERE source_platform = $1 AND source_url = $2`,
        [job.sourcePlatform, job.sourceUrl]
      );
      unchanged++;
    } else if (res.rows[0].inserted) {
      inserted++;
    } else {
      updated++;
    }
  }

  // Vagas da mesma plataforma que NÃO vieram neste lote
  if (seenUrls.length > 0) {
    await query(
      `UPDATE jobs
         SET miss_count = miss_count + 1,
             status = CASE
               WHEN miss_count + 1 >= $3 THEN 'closed'
               WHEN miss_count + 1 >= 1 THEN 'stale'
               ELSE status
             END
       WHERE source_platform = $1
         AND source_url <> ALL($2::text[])
         AND status <> 'closed'`,
      [platform, seenUrls, CLOSE_THRESHOLD]
    );
  }

  return { inserted, updated, unchanged, total: jobs.length };
}

/**
 * Chamado quando o fetch falha. NÃO altera status — apenas registra.
 * As vagas ficam como estão (open/stale), nunca closed.
 */
export async function recordFetchFailure({ platform, reason }) {
  await query(
    `INSERT INTO fetch_failures (platform, reason, occurred_at)
     VALUES ($1, $2, now())`,
    [platform, reason]
  );
}