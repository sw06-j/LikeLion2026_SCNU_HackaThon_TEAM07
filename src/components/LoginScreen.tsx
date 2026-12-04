import React, { useId, useState } from 'react';
import { Eye, EyeOff, Loader2, LogIn, UserPlus } from 'lucide-react';
import { AuthApiError, authApi } from '../api/auth';
import {
  normalizeUsername,
  validateNickname,
  validatePassword,
  validatePasswordConfirm,
  validateUsername,
} from '../auth/validators';
import { useAuthStore } from '../store/useAuthStore';
import { AUTH_LINE, STATE_LINE } from '../data/mascotLines';
import { Mascot, type MascotMood } from './Mascot';

type Mode = 'login' | 'signup';
type Field = 'username' | 'password' | 'confirm' | 'nickname';
type FieldErrors = Partial<Record<Field, string>>;

const INPUT =
  'w-full rounded-xl border bg-slate-950 px-3.5 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  type?: string;
  autoComplete: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  hintTone?: 'ok' | 'muted';
  trailing?: React.ReactNode;
}

const TextField: React.FC<TextFieldProps> = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  type = 'text',
  autoComplete,
  placeholder,
  error,
  hint,
  hintTone = 'muted',
  trailing,
}) => {
  const msgId = `${id}-msg`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-300">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={autoComplete}
          placeholder={placeholder}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? msgId : undefined}
          className={`${INPUT} ${trailing ? 'pr-12' : ''} ${error ? 'border-rose-400/70' : 'border-slate-700'}`}
        />
        {trailing}
      </div>
      {error ? (
        <p id={msgId} role="alert" className="mt-1.5 text-xs text-rose-300">
          {error}
        </p>
      ) : hint ? (
        <p id={msgId} className={`mt-1.5 text-xs ${hintTone === 'ok' ? 'text-emerald-300' : 'text-slate-400'}`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export const LoginScreen: React.FC = () => {
  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.signup);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);

  const uid = useId();
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [nickname, setNickname] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [usernameOk, setUsernameOk] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  // 마스코트 한마디: 로그인 실패 > 세션 만료 > 탭 기본
  const mascot: { mood: MascotMood; message: string } =
    !isSignup && formError
      ? { mood: 'thinking', message: AUTH_LINE.loginFailed }
      : !isSignup && sessionExpired
        ? { mood: 'worried', message: STATE_LINE.sessionExpired }
        : { mood: 'default', message: isSignup ? AUTH_LINE.signup : AUTH_LINE.login };

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setFormError(null);
    setUsernameOk(null);
    setPassword('');
    setConfirm('');
  };

  const setFieldError = (field: Field, message: string | null) =>
    setErrors((prev) => ({ ...prev, [field]: message ?? undefined }));

  // 회원가입: 아이디 입력을 마치면 형식 → 중복 순서로 확인
  const checkUsername = async () => {
    if (!isSignup || !username.trim()) return;
    const formatError = validateUsername(username);
    setFieldError('username', formatError);
    setUsernameOk(null);
    if (formatError) return;
    const normalized = normalizeUsername(username);
    try {
      const { available } = await authApi.checkUsername(normalized);
      // 확인하는 사이 입력이 바뀌었으면 결과를 버린다
      if (normalizeUsername(username) !== normalized) return;
      if (available) setUsernameOk('사용할 수 있는 아이디입니다.');
      else setFieldError('username', '이미 사용 중인 아이디입니다.');
    } catch (err) {
      if (err instanceof AuthApiError && err.status !== 0) setFieldError('username', err.message);
      // 네트워크 오류면 조용히 넘어가고 제출 때 서버가 판정
    }
  };

  const validateAll = (): FieldErrors => {
    if (!isSignup) {
      return {
        username: username.trim() ? undefined : '아이디를 입력하세요.',
        password: password ? undefined : '비밀번호를 입력하세요.',
      };
    }
    return {
      username: validateUsername(username) ?? errors.username ?? undefined,
      password: validatePassword(password) ?? undefined,
      confirm: validatePasswordConfirm(password, confirm) ?? undefined,
      nickname: validateNickname(nickname) ?? undefined,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    const next = validateAll();
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    try {
      if (isSignup) await signup(username, password, nickname);
      else await login(username, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : '요청을 처리하지 못했습니다.';
      if (err instanceof AuthApiError && err.code === 'USERNAME_TAKEN') {
        setUsernameOk(null);
        setFieldError('username', message);
      } else {
        setFormError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
      aria-pressed={showPassword}
      className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-slate-100 transition cursor-pointer"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  const tabClass = (active: boolean) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-bold transition cursor-pointer ${
      active ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'
    }`;

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3 text-center" data-slot="auth-header">
          <Mascot size="md" mood={mascot.mood} message={mascot.message} />
          <h1 className="text-2xl font-extrabold text-white">AI 시대 진로 테크트리</h1>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl">
          <div role="tablist" aria-label="로그인 또는 회원가입" className="mb-6 flex gap-1 rounded-xl bg-slate-950 p-1">
            <button
              type="button"
              role="tab"
              id={`${uid}-tab-login`}
              aria-selected={!isSignup}
              aria-controls={`${uid}-panel`}
              onClick={() => switchMode('login')}
              className={tabClass(!isSignup)}
            >
              로그인
            </button>
            <button
              type="button"
              role="tab"
              id={`${uid}-tab-signup`}
              aria-selected={isSignup}
              aria-controls={`${uid}-panel`}
              onClick={() => switchMode('signup')}
              className={tabClass(isSignup)}
            >
              회원가입
            </button>
          </div>

          <form
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${mode}`}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4"
          >

            <TextField
              id={`${uid}-username`}
              label="아이디"
              value={username}
              onChange={(v) => {
                setUsername(v);
                setUsernameOk(null);
                if (errors.username) setFieldError('username', null);
              }}
              onBlur={() => void checkUsername()}
              autoComplete="username"
              placeholder={isSignup ? '영문·숫자·밑줄 4~20자' : undefined}
              error={errors.username}
              hint={usernameOk ?? undefined}
              hintTone="ok"
            />

            {isSignup && (
              <TextField
                id={`${uid}-nickname`}
                label="닉네임"
                value={nickname}
                onChange={(v) => {
                  setNickname(v);
                  if (errors.nickname) setFieldError('nickname', null);
                }}
                autoComplete="nickname"
                placeholder="2~20자"
                error={errors.nickname}
              />
            )}

            <TextField
              id={`${uid}-password`}
              label="비밀번호"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(v) => {
                setPassword(v);
                if (errors.password) setFieldError('password', null);
              }}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder={isSignup ? '8~64자, 영문과 숫자 포함' : undefined}
              error={errors.password}
              trailing={passwordToggle}
            />

            {isSignup && (
              <TextField
                id={`${uid}-confirm`}
                label="비밀번호 확인"
                type={showPassword ? 'text' : 'password'}
                value={confirm}
                onChange={(v) => {
                  setConfirm(v);
                  if (errors.confirm) setFieldError('confirm', null);
                }}
                autoComplete="new-password"
                error={errors.confirm}
              />
            )}

            {formError && (
              <p role="alert" className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-200">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-brand/25 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 transition cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isSignup ? (
                <UserPlus className="h-4 w-4" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {isSignup ? '가입하고 시작하기' : '로그인'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
