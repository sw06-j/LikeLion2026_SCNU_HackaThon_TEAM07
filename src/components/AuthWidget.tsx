import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Compass,
  Loader2,
  LogIn,
  LogOut,
  RotateCcw,
  Settings,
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
  const unlockedSkillIds = useCareerStore((s) => s.unlockedSkillIds);
  const unlockedTitles = useCareerStore((s) => s.unlockedTitles);
  const surveyNumericPayload = useCareerStore((s) => s.surveyNumericPayload);
  const currentScreen = useCareerStore((s) => s.currentScreen);
  const setScreen = useCareerStore((s) => s.setScreen);
  const restartSurvey = useCareerStore((s) => s.restartSurvey);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmRetakeSurvey, setConfirmRetakeSurvey] = useState(false);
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
    setProfileOpen(false);
  };

  const handleConfirmRetakeSurvey = () => {
    setConfirmRetakeSurvey(false);
    setProfileOpen(false);
    restartSurvey();
  };

  return (
    <>
      {/* Floating Auth & Personal Profile Settings Pill (Bottom-Right) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-slate-700/90 bg-slate-900/95 px-3.5 py-2 text-xs text-slate-100 shadow-xl backdrop-blur">
        {user ? (
          <>
            <button
              type="button"
              onClick={() => {
                setConfirmRetakeSurvey(false);
                setProfileOpen(true);
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              {user.nickname}
              <span className="text-[11px] font-normal text-slate-400">
                (@{user.username})
              </span>
            </button>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => {
                setConfirmRetakeSurvey(false);
                setProfileOpen(true);
              }}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              프로필 설정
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
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => {
                setConfirmRetakeSurvey(false);
                setProfileOpen(true);
              }}
              title="개인 프로필 설정"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              프로필
            </button>
          </>
        )}
      </div>

      {/* Personal Profile Settings Modal */}
      {profileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => {
            setProfileOpen(false);
            setConfirmRetakeSurvey(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-cyan-400" />
                <h2 className="text-base font-extrabold text-white">
                  개인 프로필 설정
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setConfirmRetakeSurvey(false);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Account & Persistent Progress Summary */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-100">
                    {user ? `${user.nickname} (@${user.username})` : '게스트 모드 (로컬 저장)'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {user
                      ? '해금한 스킬과 칭호가 서버 DB에 영구 저장됩니다.'
                      : '로그인하면 기기를 바꿔도 스킬과 칭호가 영구 동기화됩니다.'}
                  </div>
                </div>
                {user && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-rose-500/50 hover:text-rose-300 transition cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    로그아웃
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className="rounded-lg bg-slate-900 px-3 py-2 border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">
                    해금한 전역 스킬
                  </span>
                  <strong className="text-cyan-300 text-base">
                    {unlockedSkillIds.length}개
                  </strong>
                </div>
                <div className="rounded-lg bg-slate-900 px-3 py-2 border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">
                    보유 전문 칭호
                  </span>
                  <strong className="text-amber-300 text-base">
                    {unlockedTitles.length}개
                  </strong>
                </div>
              </div>

              {unlockedTitles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {unlockedTitles.map((t) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200"
                    >
                      <Award className="w-3 h-3 text-amber-300" />
                      {t.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Career Switch (전직) & Retake Self-Diagnosis Section */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-slate-200">
                  진로 전직 · 역량 자가진단 관리
                </h3>
                <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                  {surveyNumericPayload
                    ? '현재 표준 진로 자가진단 프로필이 저장되어 있습니다.'
                    : '아직 저장된 자가진단 프로필이 없습니다.'}
                </p>
              </div>

              {currentScreen === 'DASHBOARD' && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setConfirmRetakeSurvey(false);
                    setScreen('CAREER_SELECT');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20 transition cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  다른 진로 탐색 · 전직하기 (보유 스킬 자동 유지)
                </button>
              )}

              {!confirmRetakeSurvey ? (
                <button
                  type="button"
                  onClick={() => setConfirmRetakeSurvey(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  역량 자가진단 다시하기
                </button>
              ) : (
                <div className="rounded-xl border border-rose-500/50 bg-rose-950/35 p-3.5 space-y-3">
                  <div className="flex items-start gap-2 text-xs text-rose-100">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-rose-300">
                        주의: 기존 자가진단 결과가 덮어씌워집니다
                      </p>
                      <p className="text-[11px] leading-relaxed text-rose-100/85">
                        역량 자가진단을 다시 진행하면 저장된 홀랜드(RIASEC) 흥미
                        수치와 맞춤 직무 추천 기준이 새로 계산됩니다.
                        <br />
                        (이미 해금한 스킬과 보유 칭호는 그대로 유지됩니다.)
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmRetakeSurvey(false)}
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-900 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmRetakeSurvey}
                      className="flex-1 rounded-lg bg-rose-500 py-2 text-xs font-extrabold text-white hover:bg-rose-400 cursor-pointer"
                    >
                      경고 확인 · 다시하기
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
