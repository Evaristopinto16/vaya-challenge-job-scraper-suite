import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import jobsRoutes from './routes/jobs.js';
import healthRoutes from './routes/health.js';
import statsRoutes from './routes/stats.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function buildServer() {
  const app = Fastify({ logger: true });

  // Permitir todas as origens (ou especificar a URL da Vercel)
  app.register(cors, { 
    origin: true, 
    methods: ['GET', 'POST', 'OPTIONS'] 
  });

  app.register(healthRoutes);
  app.register(statsRoutes);
  app.register(jobsRoutes, { prefix: '/jobs' });

  return app;
}