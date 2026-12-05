import { query } from '../../db/pool.js';

export default async function jobsRoutes(app) {
  app.get('/', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          q: { type: 'string' },
          company: { type: 'string' },
          location: { type: 'string' },
          status: { type: 'string', enum: ['open', 'stale', 'closed', 'unknown'] },
          platform: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
        },
      },
    },
  }, async (req) => {
    const { q, company, location, status, platform, page, limit } = req.query;
    const offset = (page - 1) * limit;

    const where = [];
    const params = [];

    if (q) {
      params.push(`%${q}%`);
      where.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }
    if (company) {
      params.push(`%${company}%`);
      where.push(`company ILIKE $${params.length}`);
    }
    if (location) {
      params.push(`%${location}%`);
      where.push(`location ILIKE $${params.length}`);
    }
    if (status) {
      params.push(status);
      where.push(`status = $${params.length}`);
    }
    if (platform) {
      params.push(platform);
      where.push(`source_platform = $${params.length}`);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const countRes = await query(`SELECT count(*)::int AS total FROM jobs ${whereSql}`, params);
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const dataRes = await query(
      `SELECT id, source_platform, source_url, apply_url, title, company,
              description, location, salary_raw, employment_type, remote, posted_at,
              status, first_seen_at, last_checked_at
       FROM jobs
       ${whereSql}
       ORDER BY first_seen_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    return {
      data: dataRes.rows,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  });

  app.get('/groups', async () => {
    const { rows } = await query(`
      SELECT canonical_id, count(*)::int AS duplicates
      FROM jobs
      WHERE canonical_id IS NOT NULL
      GROUP BY canonical_id
    `);
    return { groups: rows };
  });

  app.get('/:id', async (req, reply) => {
    const res = await query('SELECT * FROM jobs WHERE id = $1', [req.params.id]);
    if (res.rowCount === 0) return reply.code(404).send({ error: 'not found' });
    return res.rows[0];
  });
}