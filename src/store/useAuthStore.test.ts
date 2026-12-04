import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthApiError, authApi } from '../api/auth';
import { TOKEN_KEY, useAuthStore } from './useAuthStore';
import { useCareerStore } from './useCareerStore';

/** node 환경이라 localStorage 와 fetch 를 메모리 버전으로 바꿔 끼운다 */
function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  };
}

const json = (status: number, body: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const USER = { id: 1, username: 'abcd', nickname: '태환', createdAt: '2026-12-04T00:00:00Z' };
const OTHER = { id: 2, username: 'efgh', nickname: '다른', createdAt: '2026-12-04T00:00:00Z' };

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage());
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  useAuthStore.setState({ token: null, user: null, status: 'checking', sessionExpired: false });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('authApi', () => {
  it('오류 응답의 { code, message } 를 그대로 전달한다', async () => {
    fetchMock.mockResolvedValue(
      json(401, { code: 'INVALID_CREDENTIALS', message: '아이디 또는 비밀번호가 올바르지 않습니다.' })
    );
    const err = await authApi.login('abcd', 'wrong123').catch((e) => e);
    expect(err).toBeInstanceOf(AuthApiError);
    expect(err.status).toBe(401);
    expect(err.code).toBe('INVALID_CREDENTIALS');
    expect(err.message).toBe('아이디 또는 비밀번호가 올바르지 않습니다.');
  });

  it('네트워크 오류는 status 0 의 안내 문장으로 바꾼다', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const err = await authApi.me('t').catch((e) => e);
    expect(err.status).toBe(0);
    expect(err.code).toBe('NETWORK_ERROR');
  });

  it('Bearer 헤더와 JSON 본문을 붙여 보낸다', async () => {
    fetchMock.mockResolvedValue(json(204, undefined));
    await authApi.logout('tok');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/logout');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer tok');
  });
});

describe('useAuthStore', () => {
  it('로그인 성공 시 토큰을 localStorage "token" 에 저장하고 authed 가 된다', async () => {
    fetchMock.mockResolvedValue(json(200, { token: 'tok-1', user: USER }));
    await useAuthStore.getState().login('ABCD ', 'pass1234');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('tok-1');
    expect(useAuthStore.getState().status).toBe('authed');
    expect(useAuthStore.getState().user?.nickname).toBe('태환');
    // 서버 규칙처럼 소문자·공백 제거 후 보낸다
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).username).toBe('abcd');
  });

  it('저장된 토큰이 me 401 이면 토큰을 지우고 guest + 만료 표시', async () => {
    localStorage.setItem(TOKEN_KEY, 'stale');
    fetchMock.mockResolvedValue(json(401, { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' }));
    await useAuthStore.getState().init();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(useAuthStore.getState().status).toBe('guest');
    expect(useAuthStore.getState().sessionExpired).toBe(true);
  });

  it('저장된 토큰이 유효하면 그대로 authed', async () => {
    localStorage.setItem(TOKEN_KEY, 'good');
    fetchMock.mockResolvedValue(json(200, { user: USER }));
    await useAuthStore.getState().init();
    expect(useAuthStore.getState().status).toBe('authed');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('good');
  });

  it('토큰이 없으면 서버를 부르지 않고 guest', async () => {
    await useAuthStore.getState().init();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(useAuthStore.getState().status).toBe('guest');
  });

  it('로그인 실패 시 서버 message 를 그대로 던지고 토큰은 저장하지 않는다', async () => {
    fetchMock.mockResolvedValue(
      json(401, { code: 'INVALID_CREDENTIALS', message: '아이디 또는 비밀번호가 올바르지 않습니다.' })
    );
    await expect(useAuthStore.getState().login('abcd', 'nope1234')).rejects.toThrow(
      '아이디 또는 비밀번호가 올바르지 않습니다.'
    );
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('로그아웃하면 토큰을 지우고 진행 상태를 처음으로 되돌린다', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { token: 'tok-1', user: USER }));
    await useAuthStore.getState().login('abcd', 'pass1234');
    useCareerStore.getState().setScreen('DASHBOARD');
    useCareerStore.getState().selectNode('some-node');

    fetchMock.mockResolvedValueOnce(json(204, undefined));
    await useAuthStore.getState().logout();

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(useAuthStore.getState().status).toBe('guest');
    expect(useCareerStore.getState().currentScreen).toBe('ONBOARDING');
  });

  it('세션 만료 후 다른 계정으로 로그인하면 이전 진행 상태를 비운다', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { token: 'tok-1', user: USER }));
    await useAuthStore.getState().login('abcd', 'pass1234');
    useCareerStore.getState().setScreen('DASHBOARD');
    useAuthStore.getState().expire();

    fetchMock.mockResolvedValueOnce(json(200, { token: 'tok-2', user: OTHER }));
    await useAuthStore.getState().login('efgh', 'pass1234');
    expect(useCareerStore.getState().currentScreen).toBe('ONBOARDING');
  });

  it('세션 만료 후 같은 계정으로 다시 로그인하면 진행 상태를 유지한다', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { token: 'tok-1', user: USER }));
    await useAuthStore.getState().login('abcd', 'pass1234');
    useCareerStore.getState().setScreen('DASHBOARD');
    useAuthStore.getState().expire();

    fetchMock.mockResolvedValueOnce(json(200, { token: 'tok-3', user: USER }));
    await useAuthStore.getState().login('abcd', 'pass1234');
    expect(useCareerStore.getState().currentScreen).toBe('DASHBOARD');
  });
});
