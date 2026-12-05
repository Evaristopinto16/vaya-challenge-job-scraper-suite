import { query } from '../db/pool.js';

function norm(s) {
  return (s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function jaccard(a, b) {
  const sa = new Set(norm(a).split(' ').filter(Boolean));
  const sb = new Set(norm(b).split(' ').filter(Boolean));
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  const union = sa.size + sb.size - inter;
  return inter / union;
}

export async function dedupeAll() {
  const { rows } = await query(`
    SELECT id, company, title, location, description, source_platform, first_seen_at
    FROM jobs
    WHERE status = 'open' AND is_canonical = true
    ORDER BY company, title, first_seen_at
  `);

  const groups = new Map();
  for (const j of rows) {
    const key = `${norm(j.company)}|${norm(j.title)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(j);
  }

  let merged = 0;
  const pairs = [];

  for (const [, list] of groups) {
    if (list.length < 2) continue;

    const [canonical, ...rest] = list.sort(
      (a, b) => new Date(a.first_seen_at) - new Date(b.first_seen_at)
    );

    for (const dup of rest) {
      const locA = norm(canonical.location);
      const locB = norm(dup.location);
      if (locA && locB && locA !== locB) continue;

      const sim = (canonical.description && dup.description)
        ? jaccard(canonical.description, dup.description)
        : 1;

      if (sim >= 0.85) {
        await query(
          `UPDATE jobs SET canonical_id = $1, is_canonical = false WHERE id = $2`,
          [canonical.id, dup.id]
        );
        merged++;
        pairs.push({ canonical: canonical.id, duplicate: dup.id, sim });
      }
    }
  }

  return { groupsChecked: groups.size, merged, pairs };
  }