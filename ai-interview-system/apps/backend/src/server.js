import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import dotenv from 'dotenv';

import { getDb, initTables } from './db/db.js';
import { authRoutes } from './routes/auth.js';
import { questionsRoutes } from './routes/questions.js';
import { interviewRoutes } from './routes/interview.js';
import { resumeRoutes } from './routes/resume.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

const fastify = Fastify({ logger: true });

async function start() {
  await fastify.register(cors, { origin: true });
  await fastify.register(multipart);

  await fastify.register(authRoutes);
  await fastify.register(questionsRoutes, { prefix: '/' });
  await fastify.register(interviewRoutes, { prefix: '/' });
  await fastify.register(resumeRoutes, { prefix: '/' });

  const pool = await getDb();
  if (pool) {
    await initTables(pool);
  }

  await fastify.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`Backend running at http://localhost:${PORT}`);
}

start().catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
