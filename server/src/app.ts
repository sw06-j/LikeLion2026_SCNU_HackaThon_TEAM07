import cors from 'cors';
import express from 'express';
import { createAuthRouter } from './auth/routes.ts';
import { config } from './config.ts';
import { createSurveyRepo, createUserRepo, type Db } from './db.ts';
import { HttpError, errorHandler } from './errors.ts';
import { createRIASECRouter } from './survey/riasecRoutes.ts';

export function createApp(db: Db) {
  const app = express();
  app.disable('x-powered-by');

  app.use(cors({ origin: config.clientOrigin.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const users = createUserRepo(db);
  const survey = createSurveyRepo(db);
  app.use('/api/auth', createAuthRouter(users));
  app.use('/api/riasec', createRIASECRouter(users, survey));

  app.use('/api', () => {
    throw new HttpError(404, 'NOT_FOUND', '존재하지 않는 API입니다.');
  });

  app.use(errorHandler);
  return app;
}
