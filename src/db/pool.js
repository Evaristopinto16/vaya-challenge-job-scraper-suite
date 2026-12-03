import pg  from pg
import "dotenv"

export const pool = new pg.Pool({
     connectionString: process.env.DATABASE_URL,
})
export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

export async function closePool() {
  await pool.end();
}