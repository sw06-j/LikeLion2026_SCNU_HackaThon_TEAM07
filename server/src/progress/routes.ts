import { Router } from 'express';
import type { ProgressRepo, UserRepo } from '../db.ts';
import { getAuthUser, requireAuth } from '../auth/middleware.ts';
import { HttpError } from '../errors.ts';

export function createProgressRouter(
  users: UserRepo,
  progress: ProgressRepo
): Router {
  const router = Router();
  const auth = requireAuth(users);

  // 로그인한 사용자의 전역 해금 스킬 ID + 보유 칭호 조회
  router.get('/', auth, (_req, res) => {
    const me = getAuthUser(res);
    res.json(progress.getProgress(me.id));
  });

  // 로그인한 사용자의 전역 해금 스킬 ID + 보유 칭호 저장 (영속화)
  router.put('/', auth, (req, res) => {
    const me = getAuthUser(res);
    const body = req.body ?? {};
    if (!Array.isArray(body.unlockedSkillIds)) {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        'unlockedSkillIds 배열이 필요합니다.'
      );
    }
    const titles = Array.isArray(body.unlockedTitles) ? body.unlockedTitles : [];
    const updated = progress.syncProgress(me.id, body.unlockedSkillIds, titles);
    res.json(updated);
  });

  return router;
}
