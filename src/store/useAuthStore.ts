/**
 * 로그인 상태. 토큰은 localStorage 키 'token' 에 그대로 둔다
 * (OnboardingRIASECScreen 이 이 키를 직접 읽으므로 이름을 바꾸지 않는다).
 */
import { create } from 'zustand';
import { AuthApiError, authApi, type AuthUser } from '../api/auth';
import { useCareerStore } from './useCareerStore';

export const TOKEN_KEY = 'token';

export type AuthStatus = 'checking' | 'guest' | 'authed';

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  status: AuthStatus;
  /** 토큰이 만료·무효라 로그인 화면으로 돌아온 경우 (안내 대사용) */
  sessionExpired: boolean;

  init: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  signup: (username: string, password: string, nickname: string) => Promise<void>;
  logout: () => Promise<void>;
  /** API 가 401 을 주면 호출: 토큰을 지우고 로그인 화면으로 */
  expire: () => void;
}

/** private 모드 등에서 localStorage 접근이 막혀도 앱이 죽지 않게 */
const storage = {
  get: (): string | null => {
    try {
      return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
    } catch {
      return null;
    }
  },
  set: (token: string) => {
    try {
      globalThis.localStorage?.setItem(TOKEN_KEY, token);
    } catch {
      /* 저장 실패 시 이번 탭에서만 로그인 유지 */
    }
  },
  clear: () => {
    try {
      globalThis.localStorage?.removeItem(TOKEN_KEY);
    } catch {
      /* 무시 */
    }
  },
};

/** 마지막으로 로그인했던 사용자. 다른 계정이 들어오면 진행 상태를 비운다 */
let lastUserId: number | null = null;

function startSession(token: string, user: AuthUser) {
  if (lastUserId !== null && lastUserId !== user.id) useCareerStore.getState().resetSession();
  lastUserId = user.id;
  storage.set(token);
  useAuthStore.setState({ token, user, status: 'authed', sessionExpired: false });
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  status: 'checking',
  sessionExpired: false,

  init: async () => {
    const token = storage.get();
    if (!token) {
      set({ token: null, user: null, status: 'guest' });
      return;
    }
    set({ status: 'checking' });
    try {
      const { user } = await authApi.me(token);
      startSession(token, user);
    } catch (err) {
      if (err instanceof AuthApiError && err.status === 401) {
        storage.clear();
        set({ token: null, user: null, status: 'guest', sessionExpired: true });
      } else {
        // 서버가 잠시 꺼져 있는 등: 토큰은 남겨 두고 로그인 화면으로 (다시 로그인하면 덮어씀)
        set({ token: null, user: null, status: 'guest' });
      }
    }
  },

  login: async (username, password) => {
    const { token, user } = await authApi.login(username.trim().toLowerCase(), password);
    startSession(token, user);
  },

  signup: async (username, password, nickname) => {
    const { token, user } = await authApi.signup(username.trim().toLowerCase(), password, nickname.trim());
    startSession(token, user);
  },

  logout: async () => {
    const token = get().token;
    if (token) {
      try {
        await authApi.logout(token);
      } catch {
        // 이미 만료된 토큰 등 — 화면 쪽 로그아웃은 그대로 진행
      }
    }
    storage.clear();
    useCareerStore.getState().resetSession();
    lastUserId = null;
    set({ token: null, user: null, status: 'guest', sessionExpired: false });
  },

  expire: () => {
    storage.clear();
    set({ token: null, user: null, status: 'guest', sessionExpired: true });
  },
}));
