import { Router } from 'express';
import type { TreeCacheRepo } from '../db.ts';
import { HttpError } from '../errors.ts';

export function createTreeCacheRouter(treeCache: TreeCacheRepo): Router {
  const router = Router();

  // 캐시된 커스텀 테크트리 목록 조회
  router.get('/', (_req, res) => {
    res.json({ trees: treeCache.list() });
  });

  // 키워드로 서버 DB에 이미 생성된 테크트리 검색 (토큰 0 소모)
  router.get('/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const mode = typeof req.query.mode === 'string' ? req.query.mode : undefined;
    if (!q) {
      res.json({ found: false, tree: null });
      return;
    }

    const row = treeCache.find(q, mode);
    if (!row) {
      res.json({ found: false, tree: null });
      return;
    }

    try {
      res.json({
        found: true,
        cachedAt: row.created_at,
        tree: JSON.parse(row.tree_json),
      });
    } catch {
      res.json({ found: false, tree: null });
    }
  });

  // LLM으로 신규 생성 & 검증 통과한 테크트리를 서버 DB에 저장
  router.post('/', (req, res) => {
    const body = req.body ?? {};
    const query = typeof body.query === 'string' ? body.query.trim() : '';
    const tree = body.tree;

    if (!query || !tree || typeof tree !== 'object' || !Array.isArray(tree.nodes)) {
      throw new HttpError(400, 'VALIDATION_ERROR', '유효한 query와 tree 객체가 필요합니다.');
    }

    const mode = tree.mode === 'OPEN' ? 'OPEN' : 'FIXED';
    const title = typeof tree.title === 'string' ? tree.title : query;
    treeCache.save(query, mode, title, JSON.stringify(tree));

    res.status(201).json({ saved: true, query, mode, title });
  });

  return router;
}
