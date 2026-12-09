import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../../.env') });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL não definida — confira o .env na raiz do projeto');
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5, // Limite de conexões (bom para Neon)
  idleTimeoutMillis: 30000, // Fecha conexões inativas após 30s
  connectionTimeoutMillis: 10000, // Tempo máximo para conectar
  keepAlive: true, // Evita que firewalls derrubem conexões inativas
});

// ESTA LINHA É A CHAVE: Ouve erros no pool e evita que a app crash.
pool.on('error', (err) => {
  console.error('[db] Erro inesperado no pool:', err.message);
  // O pool já removeu a conexão quebrada. A próxima query criará uma nova.
});

export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

export async function closePool() {
  await pool.end();
}