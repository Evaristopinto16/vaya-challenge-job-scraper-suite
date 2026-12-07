-- 1. Ativar a extensão pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Adicionar a coluna de embedding à tabela jobs
-- O modelo bge-small-en-v1.5 produz vetores de 384 dimensões
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS embedding vector(384);

-- 3. Criar um índice HNSW para buscas de similaridade rápidas
CREATE INDEX IF NOT EXISTS idx_jobs_embedding ON jobs USING hnsw (embedding vector_cosine_ops);

-- 4. Criar a tabela de utilizadores
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
  profile_text TEXT,
  profile_embedding vector(384),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Tabela de logs de emails enviados
CREATE TABLE IF NOT EXISTS email_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  job_id UUID REFERENCES jobs(id),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);