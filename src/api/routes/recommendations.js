import { query } from '../../db/pool.js';
import { generateQueryEmbedding } from '../../pipeline/embedder.js';

export default async function recommendationsRoutes(app) {
  app.post('/', {
    schema: {
      body: {
        type: 'object',
        required: ['profileText'],
        properties: {
          profileText: { type: 'string', minLength: 10 },
          limit: { type: 'integer', minimum: 1, maximum: 20, default: 5 },
        },
      },
    },
  }, async (req) => {
    const { profileText, limit } = req.body;
    const profileEmbedding = await generateQueryEmbedding(profileText);
    const vectorStr = `[${profileEmbedding.join(',')}]`;
    const { rows } = await query(
      `SELECT id, title, company, location, source_url, apply_url,
              status, posted_at,
              1 - (embedding <=> $1::vector) AS similarity
       FROM jobs
       WHERE status = 'open' AND embedding IS NOT NULL
       ORDER BY embedding <=> $1::vector
       LIMIT $2`,
      [vectorStr, limit]
    );
    return { data: rows };
  });
}
