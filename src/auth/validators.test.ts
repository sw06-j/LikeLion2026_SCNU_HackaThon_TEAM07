import { describe, expect, it } from 'vitest';
import {
  normalizeUsername,
  validateNickname,
  validatePassword,
  validatePasswordConfirm,
  validateUsername,
} from './validators';

/** 경계값은 server/src/auth/validate.ts 규칙과 같아야 한다 */
describe('아이디 (영문·숫자·밑줄 4~20자, 소문자로 비교)', () => {
  it('3자는 거절, 4자·20자는 통과, 21자는 거절', () => {
    expect(validateUsername('abc')).not.toBeNull();
    expect(validateUsername('abcd')).toBeNull();
    expect(validateUsername('a'.repeat(20))).toBeNull();
    expect(validateUsername('a'.repeat(21))).not.toBeNull();
  });
  it('대문자는 소문자로 바꿔 검사하고, 앞뒤 공백은 무시한다', () => {
    expect(validateUsername('  ABcd_9 ')).toBeNull();
    expect(normalizeUsername('  ABcd_9 ')).toBe('abcd_9');
  });
  it('허용되지 않은 문자·빈 값은 서버와 같은 문구로 거절', () => {
    expect(validateUsername('ab-cd')).toBe('아이디는 영문, 숫자, 밑줄(_)로 4~20자여야 합니다.');
    expect(validateUsername('한글아이디')).not.toBeNull();
    expect(validateUsername('ab cd')).not.toBeNull();
    expect(validateUsername('   ')).toBe('아이디를 입력하세요.');
  });
});

describe('비밀번호 (8~64자, 영문·숫자 각 1개 이상)', () => {
  it('길이 경계', () => {
    expect(validatePassword('abc1234')).toBe('비밀번호는 8~64자여야 합니다.');
    expect(validatePassword('abcd1234')).toBeNull();
    expect(validatePassword('a1'.repeat(32))).toBeNull();
    expect(validatePassword('a1'.repeat(32) + 'x')).not.toBeNull();
  });
  it('숫자 없음·영문 없음은 거절', () => {
    expect(validatePassword('abcdefgh')).toBe('비밀번호에는 영문과 숫자가 모두 들어가야 합니다.');
    expect(validatePassword('12345678')).toBe('비밀번호에는 영문과 숫자가 모두 들어가야 합니다.');
  });
  it('빈 값', () => {
    expect(validatePassword('')).toBe('비밀번호를 입력하세요.');
  });
  it('비밀번호 확인', () => {
    expect(validatePasswordConfirm('abcd1234', 'abcd1234')).toBeNull();
    expect(validatePasswordConfirm('abcd1234', 'abcd1235')).not.toBeNull();
    expect(validatePasswordConfirm('abcd1234', '')).not.toBeNull();
  });
});

describe('닉네임 (앞뒤 공백 제거 후 2~20자)', () => {
  it('경계', () => {
    expect(validateNickname('가')).toBe('닉네임은 2~20자여야 합니다.');
    expect(validateNickname(' 가 ')).not.toBeNull();
    expect(validateNickname('가나')).toBeNull();
    expect(validateNickname('가'.repeat(20))).toBeNull();
    expect(validateNickname('가'.repeat(21))).not.toBeNull();
    expect(validateNickname('   ')).toBe('닉네임을 입력하세요.');
  });
});
