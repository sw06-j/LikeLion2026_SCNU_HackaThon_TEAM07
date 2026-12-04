/**
 * 서버 server/src/auth/validate.ts 와 같은 규칙을 화면에서 먼저 검사한다(최종 판정은 서버).
 * 문구도 서버와 같게 맞춰, 어느 쪽에서 걸려도 사용자가 같은 안내를 본다.
 * 반환: 문제가 없으면 null, 있으면 안내 문장.
 */

export const normalizeUsername = (value: string) => value.trim().toLowerCase();

export function validateUsername(value: string): string | null {
  if (!value.trim()) return '아이디를 입력하세요.';
  if (!/^[a-z0-9_]{4,20}$/.test(normalizeUsername(value))) {
    return '아이디는 영문, 숫자, 밑줄(_)로 4~20자여야 합니다.';
  }
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return '비밀번호를 입력하세요.';
  if (value.length < 8 || value.length > 64) return '비밀번호는 8~64자여야 합니다.';
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    return '비밀번호에는 영문과 숫자가 모두 들어가야 합니다.';
  }
  return null;
}

export function validateNickname(value: string): string | null {
  const nickname = value.trim();
  if (!nickname) return '닉네임을 입력하세요.';
  const length = [...nickname].length;
  if (length < 2 || length > 20) return '닉네임은 2~20자여야 합니다.';
  return null;
}

export function validatePasswordConfirm(password: string, confirm: string): string | null {
  if (!confirm) return '비밀번호를 한 번 더 입력하세요.';
  return password === confirm ? null : '비밀번호가 서로 다릅니다.';
}
