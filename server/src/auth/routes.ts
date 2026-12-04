import { Router } from 'express';
import type { UserRepo, UserRow } from '../db.ts';
import { HttpError } from '../errors.ts';
import { getAuthUser, requireAuth } from './middleware.ts';
import { hashPassword, verifyPassword } from './password.ts';
import { signToken } from './token.ts';
import { parseNickname, parsePassword, parseUsername, requireString } from './validate.ts';

/** 클라이언트에 돌려주는 사용자 정보 (비밀번호 해시 등은 제외) */
function toPublicUser(user: UserRow) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    createdAt: user.created_at,
  };
}

const issueToken = (user: UserRow) => signToken(user.id, user.token_version);

const usernameTaken = () => new HttpError(409, 'USERNAME_TAKEN', '이미 사용 중인 아이디입니다.');
const wrongPassword = () =>
  new HttpError(400, 'WRONG_PASSWORD', '현재 비밀번호가 올바르지 않습니다.');

export function createAuthRouter(users: UserRepo): Router {
  const router = Router();
  const auth = requireAuth(users);

  // 아이디 중복 확인
  router.get('/check-username', (req, res) => {
    const username = parseUsername(req.query.username);
    res.json({ username, available: !users.findByUsername(username) });
  });

  // 회원가입 → 바로 로그인 상태로 토큰 발급
  router.post('/signup', async (req, res) => {
    const body = req.body ?? {};
    const username = parseUsername(body.username);
    const password = parsePassword(body.password);
    const nickname = parseNickname(body.nickname);

    if (users.findByUsername(username)) throw usernameTaken();

    let user: UserRow;
    try {
      user = users.create(username, await hashPassword(password), nickname);
    } catch (err) {
      // 동시에 같은 아이디로 가입한 경우 UNIQUE 제약에 걸림
      if (String(err).includes('UNIQUE')) throw usernameTaken();
      throw err;
    }
    res.status(201).json({ token: issueToken(user), user: toPublicUser(user) });
  });

  // 로그인
  router.post('/login', async (req, res) => {
    const body = req.body ?? {};
    const username = requireString(body.username, '아이디를 입력하세요.').trim().toLowerCase();
    const password = requireString(body.password, '비밀번호를 입력하세요.');

    const user = users.findByUsername(username);
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', '아이디 또는 비밀번호가 올바르지 않습니다.');
    }
    res.json({ token: issueToken(user), user: toPublicUser(user) });
  });

  // 내 정보 (토큰 확인용으로도 사용)
  router.get('/me', auth, (_req, res) => {
    res.json({ user: toPublicUser(getAuthUser(res)) });
  });

  // 로그아웃: 이 계정으로 발급된 토큰을 모두 무효화
  router.post('/logout', auth, (_req, res) => {
    users.revokeTokens(getAuthUser(res).id);
    res.status(204).end();
  });

  // 비밀번호 변경 → 기존 토큰은 무효, 새 토큰 발급
  router.patch('/password', auth, async (req, res) => {
    const me = getAuthUser(res);
    const body = req.body ?? {};
    const currentPassword = requireString(body.currentPassword, '현재 비밀번호를 입력하세요.');
    const newPassword = parsePassword(body.newPassword);

    if (!(await verifyPassword(currentPassword, me.password_hash))) throw wrongPassword();

    users.updatePassword(me.id, await hashPassword(newPassword));
    const updated = users.findById(me.id)!;
    res.json({ token: issueToken(updated), user: toPublicUser(updated) });
  });

  // 회원 탈퇴 (비밀번호 재확인)
  router.delete('/me', auth, async (req, res) => {
    const me = getAuthUser(res);
    const password = requireString((req.body ?? {}).password, '비밀번호를 입력하세요.');

    if (!(await verifyPassword(password, me.password_hash))) throw wrongPassword();

    users.delete(me.id);
    res.status(204).end();
  });

  return router;
}
