import jwt from 'jsonwebtoken';
import { config } from '../config.ts';

export interface TokenPayload {
  sub: string; // user id
  ver: number; // users.token_version (비밀번호 변경/로그아웃 시 증가 → 기존 토큰 무효)
}

export function signToken(userId: number, tokenVersion: number): string {
  return jwt.sign({ ver: tokenVersion }, config.jwtSecret, {
    subject: String(userId),
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

/** 유효하지 않거나 만료된 토큰이면 null */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub || typeof payload.ver !== 'number') {
      return null;
    }
    return { sub: payload.sub, ver: payload.ver };
  } catch {
    return null;
  }
}
