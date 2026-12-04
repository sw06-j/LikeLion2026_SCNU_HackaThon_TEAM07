import type { RequestHandler, Response } from 'express';
import type { UserRepo, UserRow } from '../db.ts';
import { HttpError } from '../errors.ts';
import { verifyToken } from './token.ts';

const unauthorized = () => new HttpError(401, 'UNAUTHORIZED', '로그인이 필요합니다.');

/** Authorization: Bearer <token> 을 검사하고, 통과하면 res.locals.user 에 사용자를 넣는다 */
export function requireAuth(users: UserRepo): RequestHandler {
  return (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw unauthorized();

    const payload = verifyToken(token);
    if (!payload) throw unauthorized();

    const user = users.findById(Number(payload.sub));
    // 탈퇴한 사용자이거나, 비밀번호 변경/로그아웃으로 무효화된 토큰
    if (!user || user.token_version !== payload.ver) throw unauthorized();

    res.locals.user = user;
    next();
  };
}

/** requireAuth 를 거친 라우트에서 로그인한 사용자 꺼내기 */
export function getAuthUser(res: Response): UserRow {
  return res.locals.user as UserRow;
}
