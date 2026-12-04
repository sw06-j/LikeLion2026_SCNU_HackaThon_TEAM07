import cors from 'cors';
import express from 'express';
import { createAuthRouter } from './auth/routes.ts';
import { config } from './config.ts';
import {
  createProgressRepo,
  createSurveyRepo,
  createTreeCacheRepo,
  createUserRepo,
  type Db,
} from './db.ts';
import { HttpError, errorHandler } from './errors.ts';
import { createProgressRouter } from './progress/routes.ts';
import { createRIASECRouter } from './survey/riasecRoutes.ts';
import { createTreeCacheRouter } from './trees/routes.ts';

export function createApp(db: Db) {
  const app = express();
  app.disable('x-powered-by');

  app.use(cors({ origin: config.clientOrigin.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '500kb' }));

  const users = createUserRepo(db);
  const treeCache = createTreeCacheRepo(db);
  const progress = createProgressRepo(db);
  const survey = createSurveyRepo(db);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/auth', createAuthRouter(users));
  app.use('/api/trees', createTreeCacheRouter(treeCache));
  app.use('/api/progress', createProgressRouter(users, progress));
  app.use('/api/riasec', createRIASECRouter(users, survey));

  app.use('/api', () => {
    throw new HttpError(404, 'NOT_FOUND', '존재하지 않는 API입니다.');
  });

  app.use(errorHandler);
  return app;
}
