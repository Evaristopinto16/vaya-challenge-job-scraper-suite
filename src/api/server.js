import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import jobsRoutes from './routes/jobs.js';
import healthRoutes from './routes/health.js';
import statsRoutes from './routes/stats.js';
import geoRoutes from './routes/geo.js';
import recommendationsRoutes from './routes/recommendations.js';
import citiesRoutes from './routes/cities.js';
const __dirname = dirname(fileURLToPath(import.meta.url));

export function buildServer() {
  const app = Fastify({ logger: true, trustProxy: true });

  app.register(cors, { origin: true });
  app.register(geoRoutes, { prefix: '/geo' });  
  app.register(healthRoutes);
  app.register(statsRoutes);
  app.register(jobsRoutes, { prefix: '/jobs' });
  app.register(recommendationsRoutes, { prefix: '/recommendations' });
  app.register(citiesRoutes, { prefix: '/cities' });

  // Em produção, serve o build do Vite
  if (process.env.NODE_ENV === 'production') {
    app.register(fastifyStatic, {
      root: join(__dirname, '../../frontend/dist'),
      prefix: '/',
    });
  }

  return app;
}