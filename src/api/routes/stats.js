import { query } from '../../db/pool.js';

export default async function statsRoutes(app) {
  app.get('/stats', async () => {
    const byPlatform = await query(
      `SELECT source_platform, status, count(*)::int AS count
       FROM jobs GROUP BY source_platform, status ORDER BY source_platform, status`
    );
    const byStatus = await query(
      `SELECT status, count(*)::int AS count FROM jobs GROUP BY status`
    );
    return { byPlatform: byPlatform.rows, byStatus: byStatus.rows };
  });
}