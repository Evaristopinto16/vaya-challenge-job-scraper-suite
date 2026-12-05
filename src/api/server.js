import Fastify from 'fastify';
import cors from '@fastify/cors';
import jobsRoutes from './routes/jobs.js';
import healthRoutes from './routes/health.js';
import statsRoutes from './routes/stats.js';

export function buildServer() {
  const app = Fastify({ logger: true });

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(statsRoutes);
  app.register(jobsRoutes, { prefix: '/jobs' });

  return app;
}