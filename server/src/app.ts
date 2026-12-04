import cors from 'cors';
import express from 'express';
import { createAuthRouter } from './auth/routes.ts';
import { config } from './config.ts';
import {
  createProgressRepo,
  createTreeCacheRepo,
  createUserRepo,
  type Db,
  type ProgressRepo,
  type TreeCacheRepo,
  type UserRepo,
} from './db.ts';
import { HttpError, errorHandler } from './errors.ts';
import { createProgressRouter } from './progress/routes.ts';
import { createTreeCacheRouter } from './trees/routes.ts';

export interface AppRepos {
  users: UserRepo;
  treeCache: TreeCacheRepo;
  progress: ProgressRepo;
}

function isAppRepos(arg: Db | AppRepos): arg is AppRepos {
  return typeof arg === 'object' && arg !== null && 'users' in arg;
}

export function createApp(dbOrRepos: Db | AppRepos) {
  const app = express();
  app.disable('x-powered-by');

  const corsOrigin = process.env.CLIENT_ORIGIN
    ? config.clientOrigin.split(',').map((o) => o.trim())
    : process.env.VERCEL
      ? true
      : config.clientOrigin.split(',').map((o) => o.trim());

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '500kb' }));

  const { users, treeCache, progress } = isAppRepos(dbOrRepos)
    ? dbOrRepos
    : {
        users: createUserRepo(dbOrRepos),
        treeCache: createTreeCacheRepo(dbOrRepos),
        progress: createProgressRepo(dbOrRepos),
      };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/auth', createAuthRouter(users));
  app.use('/api/trees', createTreeCacheRouter(treeCache));
  app.use('/api/progress', createProgressRouter(users, progress));

  app.use('/api', () => {
    throw new HttpError(404, 'NOT_FOUND', '존재하지 않는 API입니다.');
  });

  app.use(errorHandler);
  return app;
}
