import { query } from '../../db/pool.js';

export default async function healthRoutes(app) {
  app.get('/health', async () => {
    const db = await query('SELECT 1 AS ok');
    return { status: 'ok', db: db.rows[0].ok === 1 };
  });
}