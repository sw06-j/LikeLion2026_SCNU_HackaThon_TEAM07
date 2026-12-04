import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  LogIn,
  LogOut,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';

interface AuthUser {
  id: number;
  username: string;
  nickname: string;
  createdAt: string;
}

const TOKEN_KEY = 'skilltree_auth_token';

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      data?.error?.message ?? data?.message ?? `요청 실패 (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export const AuthWidget: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<'login' | 'signup'>('login');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [checkMsg, setCheckMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Restore session on mount & sync persistent DB skills/titles
  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    apiJson<{ user: AuthUser }>('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        setUser(res.user);
        useCareerStore.getState().syncProgressFromServer(token);
      })
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY);
      });
  }, []);

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setNickname('');
    setCheckMsg(null);
    setError(null);
  };

  const handleCheckUsername = async () => {
    setError(null);
    setCheckMsg(null);
    if (!username.trim()) {
      setError('아이디를 먼저 입력하세요.');
      return;
    }
    try {
      const res = await apiJson<{ username: string; available: boolean }>(
        `/api/auth/check-username?username=${encodeURIComponent(username.trim())}`
      );
      setCheckMsg(
        res.available
          ? { ok: true, text: '사용 가능한 아이디입니다.' }
          : { ok: false, text: '이미 사용 중인 아이디입니다.' }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : '중복 확인 실패');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint =
        tab === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const body =
        tab === 'signup'
          ? { username: username.trim(), password, nickname: nickname.trim() }
          : { username: username.trim(), password };

      const res = await apiJson<{ token: string; user: AuthUser }>(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      window.localStorage.setItem(TOKEN_KEY, res.token);
      setUser(res.user);
      useCareerStore.getState().syncProgressFromServer(res.token);
      setModalOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : '인증에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <>
      {/* Floating Auth Status Pill (Bottom-Right so it never covers Dashboard header controls) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-slate-700/90 bg-slate-900/95 px-3.5 py-2 text-xs text-slate-100 shadow-xl backdrop-blur">
        {user ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
              <User className="w-3.5 h-3.5" />
              {user.nickname}
              <span className="text-[11px] font-normal text-slate-400">
                (@{user.username})
              </span>
            </span>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-rose-300 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              로그아웃
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-cyan-300 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              로그인
            </button>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 font-bold text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              회원가입
            </button>
          </>
        )}
      </div>

      {/* Compact Auth Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-1 rounded-xl bg-slate-950 p-1 border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setError(null);
                    setCheckMsg(null);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    tab === 'login'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  로그인
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setError(null);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    tab === 'signup'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  회원가입
                </button>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  아이디
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setCheckMsg(null);
                    }}
                    placeholder="영문/숫자/_ 4~20자"
                    required
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  {tab === 'signup' && (
                    <button
                      type="button"
                      onClick={handleCheckUsername}
                      className="shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400 transition cursor-pointer"
                    >
                      중복확인
                    </button>
                  )}
                </div>
                {checkMsg && (
                  <p
                    className={`mt-1 text-[11px] font-medium ${
                      checkMsg.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {checkMsg.ok && (
                      <CheckCircle2 className="inline w-3 h-3 mr-1" />
                    )}
                    {checkMsg.text}
                  </p>
                )}
              </div>

              {tab === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    닉네임
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="2~20자"
                    required
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  비밀번호
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="영문+숫자 포함 8자 이상"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 disabled:opacity-50 transition cursor-pointer"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {tab === 'signup' ? '회원가입 완료' : '로그인'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
