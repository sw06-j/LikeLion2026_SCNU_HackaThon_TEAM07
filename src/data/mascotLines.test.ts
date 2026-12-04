import { describe, expect, it } from 'vitest';
import { AUTH_LINE, SCREEN_LINE, STATE_LINE, riasecResultLine } from './mascotLines';

/** 문장 끝(. ? ! … 또는 줄 끝) 앞 글자가 '요'면 해요체, 아니면 반말로 본다 — 간단한 정규식 수준 */
function endings(line: string): ('haeyo' | 'banmal')[] {
  return line
    .split(/[.?!…]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (/요$/.test(s) ? 'haeyo' : 'banmal'));
}
const mixed = (line: string) => new Set(endings(line)).size > 1;

const ALL: string[] = [
  ...Object.values(AUTH_LINE),
  ...Object.values(STATE_LINE),
  SCREEN_LINE.riasecIntro(48),
  riasecResultLine('SIA', null).message,
  riasecResultLine('SIA', '응답이 고르게 분포되어 있습니다.').message,
];

describe('마스코트 대사', () => {
  it('대사는 비어 있지 않고 30자 이하다 (25자 안팎)', () => {
    for (const line of ALL) {
      expect(line.trim().length).toBeGreaterThan(0);
      expect(line.length, line).toBeLessThanOrEqual(30);
    }
  });

  it('모두 반말이고, 한 대사 안에서 해요체와 섞이지 않는다', () => {
    for (const line of ALL) {
      expect(mixed(line), line).toBe(false);
      expect(endings(line).every((e) => e === 'banmal'), line).toBe(true);
    }
    // 검사기가 실제로 섞인 문장을 잡는지
    expect(mixed('판단은 네가 하네. 그대로 가면 돼요.')).toBe(true);
    expect(mixed('잠깐만, 가져오는 중…')).toBe(false);
  });

  it('RIASEC 결과: warning 이 있으면 thinking, 없으면 happy + 홀랜드 코드', () => {
    expect(riasecResultLine('SIA', '응답이 고르게 분포되어 있습니다.').mood).toBe('thinking');
    const ok = riasecResultLine('SIA', null);
    expect(ok.mood).toBe('happy');
    expect(ok.message).toContain('SIA');
  });

  it('문항 수가 대사에 들어간다', () => {
    expect(SCREEN_LINE.riasecIntro(48)).toBe('48개야. 정답은 없어.');
  });
});
