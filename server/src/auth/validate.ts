import { HttpError } from '../errors.ts';

const invalid = (message: string) => new HttpError(400, 'VALIDATION_ERROR', message);

/** 아이디: 영문/숫자/밑줄 4~20자, 소문자로 저장 */
export function parseUsername(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw invalid('아이디를 입력하세요.');
  const username = value.trim().toLowerCase();
  if (!/^[a-z0-9_]{4,20}$/.test(username)) {
    throw invalid('아이디는 영문, 숫자, 밑줄(_)로 4~20자여야 합니다.');
  }
  return username;
}

/** 비밀번호: 8~64자, 영문과 숫자를 각각 1개 이상 */
export function parsePassword(value: unknown): string {
  if (typeof value !== 'string' || !value) throw invalid('비밀번호를 입력하세요.');
  if (value.length < 8 || value.length > 64) {
    throw invalid('비밀번호는 8~64자여야 합니다.');
  }
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    throw invalid('비밀번호에는 영문과 숫자가 모두 들어가야 합니다.');
  }
  return value;
}

/** 닉네임: 앞뒤 공백 제거 후 2~20자 */
export function parseNickname(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw invalid('닉네임을 입력하세요.');
  const nickname = value.trim();
  if ([...nickname].length < 2 || [...nickname].length > 20) {
    throw invalid('닉네임은 2~20자여야 합니다.');
  }
  return nickname;
}

/** 로그인 등에서 값이 비어 있지 않은 문자열인지만 확인 */
export function requireString(value: unknown, message: string): string {
  if (typeof value !== 'string' || !value) throw invalid(message);
  return value;
}
