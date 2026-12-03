import { z } from 'zod';

/**
 * Estados possíveis de uma vaga no índice.
 * - OPEN:    listada e confirmada na última checagem bem-sucedida
 * - STALE:   não foi encontrada na última checagem, mas ainda não há confirmação suficiente
 * - CLOSED:  ausente em N checagens bem-sucedidas consecutivas
 * - UNKNOWN: falha de fetch — NÃO é prova de fechamento
 */
export const JobStatus = Object.freeze({
  OPEN: 'open',
  STALE: 'stale',
  CLOSED: 'closed',
  UNKNOWN: 'unknown',
});

/**
 * Saída de QUALQUER conector, antes de ir pro banco.
 * Se um conector produzir algo fora deste formato, o parse lança erro
 * e a vaga não entra no índice (evita lixo no banco).
 */
export const RawJobSchema = z.object({
  sourcePlatform: z.string().min(1),
  sourceUrl: z.string().url(),
  applyUrl: z.string().url().nullable(),
  title: z.string().min(1),
  company: z.string().min(1),
  description: z.string().default(''),
  location: z.string().nullable(),
  salaryRaw: z.string().nullable(),
  employmentType: z.string().nullable(),
  remote: z.boolean().nullable(),
  postedAt: z.coerce.date().nullable(),
});

/**
 * Registro como fica no banco, com campos de controle do pipeline.
 * `contentHash` detecta mudança; `firstSeenAt`/`lastCheckedAt` dão a linha do tempo.
 */
export const JobRecordSchema = RawJobSchema.extend({
  id: z.string().uuid(),
  contentHash: z.string().min(1),
  status: z.enum(Object.values(JobStatus)),
  firstSeenAt: z.date(),
  lastCheckedAt: z.date(),
});

/**
 * Configuração de uma fonte (empresa ou board) a ser indexada.
 * Ex.: { platform: 'greenhouse', token: 'stripe', companyName: 'Stripe' }
 */
export const SourceConfigSchema = z.object({
  platform: z.string().min(1),
  companyName: z.string().min(1),
  token: z.string().optional(),   // usado por ATS com API (Greenhouse, Lever…)
  url: z.string().url().optional(), // usado por scraping (WP Job Manager, boards…)
});