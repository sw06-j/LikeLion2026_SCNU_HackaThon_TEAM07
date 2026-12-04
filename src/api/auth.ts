/**
 * /api/auth/* 호출 래퍼. 서버 계약은 server/README.md · server/src/auth/routes.ts 기준(바꾸지 않는다).
 * 실패하면 항상 AuthApiError({ status, code, message })를 던진다. message 는 화면에 그대로 보여 줘도 되는 문장.
 */

export interface AuthUser {
  id: number;
  username: string;
  nickname: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export class AuthApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
  }
}

const BASE = '/api/auth';
const NETWORK_MESSAGE = '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {};
  if (init.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...(init.headers as Record<string, string>) } });
  } catch {
    throw new AuthApiError(0, 'NETWORK_ERROR', NETWORK_MESSAGE);
  }

  if (res.status === 204) return undefined as T;

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // 본문이 JSON 이 아니면(프록시 오류 등) 아래에서 일반 오류로 처리
  }

  if (!res.ok) {
    const body = (data ?? {}) as { code?: unknown; message?: unknown };
    throw new AuthApiError(
      res.status,
      typeof body.code === 'string' ? body.code : 'UNKNOWN_ERROR',
      typeof body.message === 'string' ? body.message : NETWORK_MESSAGE
    );
  }
  return data as T;
}

export const authApi = {
  login: (username: string, password: string) =>
    request<AuthResponse>('/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  signup: (username: string, password: string, nickname: string) =>
    request<AuthResponse>('/signup', { method: 'POST', body: JSON.stringify({ username, password, nickname }) }),

  checkUsername: (username: string) =>
    request<{ username: string; available: boolean }>(`/check-username?username=${encodeURIComponent(username)}`),

  me: (token: string) => request<{ user: AuthUser }>('/me', {}, token),

  logout: (token: string) => request<void>('/logout', { method: 'POST' }, token),
};
